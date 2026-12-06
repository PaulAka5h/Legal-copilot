"use client";

import { startTransition, useActionState, useEffect, useState, type ReactNode } from "react";
import type { LoginState } from "@/lib/session";

export type LoginAction = (state: LoginState, formData: FormData) => Promise<LoginState>;
type LoginFailure = NonNullable<LoginState>["status"];

export function MockLoginForm({
  action,
  notices,
  children,
}: {
  action: LoginAction;
  notices: Record<LoginFailure, string>;
  children: ReactNode;
}) {
  const [state, formAction, isPending] = useActionState(action, null);
  const [showError, setShowError] = useState(false);

  useEffect(() => {
    setShowError(state !== null);
  }, [state]);

  return (
    <form
      className={showError ? "login-form has-error" : "login-form"}
      data-pending={isPending}
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => {
          formAction(new FormData(event.currentTarget));
        });
      }}
      onInput={() => setShowError(false)}
    >
      {showError && state ? (
        <p className="form-error" role="alert">
          {notices[state.status]}
        </p>
      ) : null}
      {children}
    </form>
  );
}
