"use client";

import { useActionState } from "react";
import { requestPasswordReset, type ResetState } from "@/app/actions";
import { Field } from "@/components/Field";
import { Icon } from "@/components/Icon";
import type { Dictionary } from "@/lib/i18n";

export function ForgotPasswordForm({
  copy,
}: {
  copy: Dictionary["forgotPassword"];
}) {
  const [state, formAction] = useActionState<ResetState, FormData>(
    requestPasswordReset,
    null,
  );
  const errors = state?.status === "invalid" ? state.errors : {};

  if (state?.status === "sent") {
    return (
      <p className="form-success" role="status">
        {copy.success}
      </p>
    );
  }

  return (
    <form action={formAction}>
      {state?.status === "unavailable" ? (
        <p className="form-error" role="alert">
          {state.message}
        </p>
      ) : null}
      <Field
        label={copy.email}
        icon="mail"
        error={errors.email}
        errorId="forgot-email-error"
      >
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          aria-label={copy.email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "forgot-email-error" : undefined}
        />
      </Field>
      <button className="primary-button" type="submit">
        {copy.submit}
        <Icon name="arrow" size={19} />
      </button>
    </form>
  );
}
