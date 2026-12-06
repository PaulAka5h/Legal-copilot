"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { backendRequest, type ProblemDetails } from "@/lib/api/backendClient";
import { dictionaries } from "./i18n";
import { getLanguage } from "./language";
import { requestOrigin } from "./serverRequest";
import {
  applySessionCookie,
  clearSession,
  type SessionUser,
} from "./session";

export type SignUpField =
  | "fullName"
  | "email"
  | "password"
  | "confirmPassword"
  | "draftNotice";

export type SignUpState =
  | { status: "invalid"; errors: Partial<Record<SignUpField, string>>; message?: string }
  | { status: "unavailable"; message: string }
  | null;

function messageFor(
  problem: ProblemDetails,
  copy: { emailTaken: string; origin: string; unavailable: string },
) {
  if (problem.status === 409) return copy.emailTaken;
  if (problem.status === 403) return copy.origin;
  if (problem.status === 422) return problem.detail ?? copy.unavailable;
  return copy.unavailable;
}

export async function signUpLawyer(
  _state: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  const language = await getLanguage();
  const copy = dictionaries[language].lawyer.signup;
  const errors: Partial<Record<SignUpField, string>> = {};
  const text = (key: string) => String(formData.get(key) ?? "").trim();

  if (!text("fullName")) errors.fullName = copy.errors.required;

  const email = text("email");
  if (!email) errors.email = copy.errors.required;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = copy.errors.email;

  const password = String(formData.get("password") ?? "");
  if (!password) errors.password = copy.errors.required;
  else if (password.length < 12) errors.password = copy.errors.passwordLength;

  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (!confirmPassword) errors.confirmPassword = copy.errors.required;
  else if (confirmPassword !== password)
    errors.confirmPassword = copy.errors.passwordMatch;

  if (formData.get("draftNotice") !== "on")
    errors.draftNotice = copy.errors.draftNotice;

  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const origin = await requestOrigin();
  const registered = await backendRequest<SessionUser>("/api/v1/auth/register", {
    method: "POST",
    origin,
    body: {
      email,
      password,
      full_name: text("fullName"),
      preferred_language: language,
    },
  });

  if (!registered.ok) {
    if (registered.problem.status === 409) {
      return {
        status: "invalid",
        errors: { email: copy.errors.emailTaken },
        message: messageFor(registered.problem, copy.errors),
      };
    }
    return {
      status: "unavailable",
      message: messageFor(registered.problem, copy.errors),
    };
  }

  const loggedIn = await backendRequest<SessionUser>("/api/v1/auth/login", {
    method: "POST",
    origin,
    body: { email, password },
  });

  if (!loggedIn.ok || !(await applySessionCookie(loggedIn.setCookie))) {
    await clearSession();
    return {
      status: "unavailable",
      message: copy.errors.accountCreatedSignIn,
    };
  }

  revalidatePath("/", "layout");
  redirect(loggedIn.data.role === "lawyer" ? "/lawyer/dashboard" : "/client/dashboard");
}
