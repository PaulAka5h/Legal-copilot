"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { dictionaries } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";
import { requestOrigin } from "@/lib/serverRequest";
import {
  applySessionCookie,
  clearSession,
  getSession,
  problemMessage,
  sessionCookieHeader,
  type LoginState,
  type SessionUser,
} from "@/lib/session";
import { backendRequest } from "@/lib/api/backendClient";

export type ResetState =
  | { status: "invalid"; errors: Partial<Record<"email" | "password" | "token" | "confirm", string>> }
  | { status: "sent" }
  | { status: "ok" }
  | { status: "unavailable"; message: string }
  | null;

export async function setLanguage(formData: FormData) {
  const language = formData.get("language") === "bn" ? "bn" : "en";
  const store = await cookies();
  store.set("lang", language, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}

async function authCopy() {
  const language = await getLanguage();
  return dictionaries[language];
}

async function signIn(formData: FormData): Promise<LoginState> {
  const copy = (await authCopy()).auth;
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const mfaCode = String(formData.get("mfaCode") ?? "").trim();

  if (!email || !password) {
    return { status: "invalid", message: copy.invalid };
  }

  const result = await backendRequest<SessionUser>("/api/v1/auth/login", {
    method: "POST",
    origin: await requestOrigin(),
    body: {
      email,
      password,
      ...(mfaCode ? { mfa_code: mfaCode } : {}),
    },
  });

  if (!result.ok) {
    return {
      status:
        result.problem.status === 401
          ? "invalid"
          : result.problem.status === 429
            ? "rate_limited"
            : result.problem.status === 403
              ? "origin"
              : result.problem.status === 503
                ? "unavailable"
                : "invalid",
      message: problemMessage(result.problem, copy),
    };
  }

  if (!(await applySessionCookie(result.setCookie))) {
    return { status: "unavailable", message: copy.unavailable };
  }

  revalidatePath("/", "layout");
  redirect(result.data.role === "lawyer" ? "/lawyer/dashboard" : "/client/dashboard");
}

export async function lawyerLogin(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  return signIn(formData);
}

export async function clientLogin(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  return signIn(formData);
}

export async function signOut() {
  const session = await getSession();
  const cookie = await sessionCookieHeader();
  if (cookie) {
    await backendRequest("/api/v1/auth/logout", {
      method: "POST",
      cookie,
      origin: await requestOrigin(),
    });
  }
  await clearSession();
  revalidatePath("/", "layout");
  redirect(session?.role === "client" ? "/client/login" : "/lawyer/login");
}

export async function signOutAll() {
  const cookie = await sessionCookieHeader();
  if (cookie) {
    await backendRequest("/api/v1/auth/logout-all", {
      method: "POST",
      cookie,
      origin: await requestOrigin(),
    });
  }
  await clearSession();
  revalidatePath("/", "layout");
  redirect("/lawyer/login");
}

export async function requestPasswordReset(
  _state: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const copy = (await authCopy()).forgotPassword;
  const email = String(formData.get("email") ?? "").trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "invalid", errors: { email: copy.emailError } };
  }

  const result = await backendRequest("/api/v1/auth/password/forgot", {
    method: "POST",
    origin: await requestOrigin(),
    body: { email },
  });

  if (result.status === 429) {
    return { status: "unavailable", message: copy.rateLimited };
  }
  if (result.status === 403 || result.status === 503) {
    return { status: "unavailable", message: copy.unavailable };
  }

  return { status: "sent" };
}

export type AcceptInvitationState =
  | { status: "invalid"; errors: Partial<Record<"password" | "confirm", string>> }
  | { status: "unavailable"; message: string }
  | null;

export async function acceptClientInvitation(
  _state: AcceptInvitationState,
  formData: FormData,
): Promise<AcceptInvitationState> {
  const copy = (await authCopy()).client.invitation;
  const token = String(formData.get("token") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const errors: Partial<Record<"password" | "confirm", string>> = {};
  if (!token) return { status: "unavailable", message: copy.invalidToken };
  if (password.length < 12) errors.password = copy.passwords.passwordLength;
  if (password !== confirm) errors.confirm = copy.passwords.passwordMatch;
  if (Object.keys(errors).length) return { status: "invalid", errors };

  const result = await backendRequest<SessionUser>(
    "/api/v1/auth/invitations/accept",
    {
      method: "POST",
      origin: await requestOrigin(),
      body: { token, password },
    },
  );

  if (!result.ok) {
    return {
      status: "unavailable",
      message:
        result.problem.status === 429
          ? copy.rateLimited
          : result.problem.status === 400
            ? copy.invalidToken
            : copy.unavailable,
    };
  }

  if (!(await applySessionCookie(result.setCookie))) {
    return { status: "unavailable", message: copy.unavailable };
  }

  revalidatePath("/", "layout");
  redirect("/client/dashboard");
}

export async function resetLawyerPassword(
  _state: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const copy = (await authCopy()).resetPassword;
  const token = String(formData.get("token") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const errors: Partial<Record<"password" | "confirm" | "token", string>> = {};

  if (!token) errors.token = copy.invalidToken;
  if (password.length < 12) errors.password = copy.passwordLength;
  if (password !== confirm) errors.confirm = copy.passwordMatch;
  if (Object.keys(errors).length) return { status: "invalid", errors };

  const result = await backendRequest("/api/v1/auth/password/reset", {
    method: "POST",
    origin: await requestOrigin(),
    body: { token, new_password: password },
  });

  if (result.ok) return { status: "ok" };
  if (result.status === 400) {
    return { status: "invalid", errors: { token: copy.invalidToken } };
  }
  return {
    status: "unavailable",
    message: result.status === 429 ? copy.rateLimited : copy.unavailable,
  };
}
