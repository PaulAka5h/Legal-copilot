import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";
import {
  backendRequest,
  isUsableSessionCookie,
  type ProblemDetails,
} from "@/lib/api/backendClient";

export type Role = "lawyer" | "client";

export type SessionUser = {
  id: string;
  email: string;
  role: Role;
  full_name: string;
  preferred_language: "en" | "bn";
};

export type LoginState =
  | {
      status: "invalid" | "rate_limited" | "origin" | "unavailable" | "mfa";
      message: string;
    }
  | null;

const SESSION_COOKIE = "lc_session";
const DEFAULT_MAX_AGE = 60 * 60 * 12;

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function sessionCookieHeader(): Promise<string | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return isUsableSessionCookie(value) ? `${SESSION_COOKIE}=${value}` : null;
}

export const getSession = cache(async (): Promise<SessionUser | null> => {
  const cookie = await sessionCookieHeader();
  if (!cookie) return null;

  const result = await backendRequest<SessionUser>("/api/v1/me", { cookie });
  return result.ok ? result.data : null;
});

export async function applySessionCookie(setCookie: string | null) {
  if (!setCookie) return false;

  const [pair] = setCookie.split(";");
  const separator = pair.indexOf("=");
  if (separator < 0) return false;

  const name = pair.slice(0, separator).trim();
  const value = pair.slice(separator + 1).trim();
  if (name !== SESSION_COOKIE || !value) return false;

  const maxAgeMatch = /max-age=(\d+)/i.exec(setCookie);
  const maxAge = maxAgeMatch ? Number(maxAgeMatch[1]) : DEFAULT_MAX_AGE;
  const store = await cookies();
  store.set(SESSION_COOKIE, value, cookieOptions(maxAge));
  return true;
}

export async function clearSession() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...cookieOptions(0) });
}

export function problemMessage(
  problem: ProblemDetails,
  copy: { invalid: string; rateLimited: string; origin: string; unavailable: string },
) {
  if (problem.status === 401) return copy.invalid;
  if (problem.status === 429) return copy.rateLimited;
  if (problem.status === 403) return copy.origin;
  return copy.unavailable;
}
