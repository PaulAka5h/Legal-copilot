"use client";

import { useActionState, type ReactNode } from "react";
import type { LoginState } from "@/lib/session";

export type LoginAction = (
  state: LoginState,
  formData: FormData,
) => Promise<LoginState>;

export function LoginForm({
  action,
  children,
}: {
  action: LoginAction;
  children: ReactNode;
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction}>
      {state?.message ? (
        <p className="form-error" role="alert" aria-live="polite">
          {state.message}
        </p>
      ) : null}
      {children}
    </form>
  );
}
