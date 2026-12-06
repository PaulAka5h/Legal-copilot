"use client";

import { useActionState } from "react";
import { resetLawyerPassword, type ResetState } from "@/app/actions";
import { PasswordField } from "@/components/PasswordField";
import { Icon } from "@/components/Icon";
import type { Dictionary } from "@/lib/i18n";

export function ResetPasswordForm({
  token,
  copy,
  showLabel,
  hideLabel,
}: {
  token: string;
  copy: Dictionary["resetPassword"];
  showLabel: string;
  hideLabel: string;
}) {
  const [state, formAction] = useActionState<ResetState, FormData>(
    resetLawyerPassword,
    null,
  );
  const errors = state?.status === "invalid" ? state.errors : {};

  if (state?.status === "ok") {
    return (
      <p className="form-success" role="status">
        {copy.success}
      </p>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />
      {state?.status === "unavailable" ? (
        <p className="form-error" role="alert">
          {state.message}
        </p>
      ) : null}
      {errors.token ? (
        <p className="form-error" role="alert">
          {errors.token}
        </p>
      ) : null}
      <PasswordField
        label={copy.password}
        ariaLabel={copy.password}
        defaultValue=""
        name="password"
        autoComplete="new-password"
        showLabel={showLabel}
        hideLabel={hideLabel}
        error={errors.password}
        errorId="reset-password-error"
      />
      <PasswordField
        label={copy.confirm}
        ariaLabel={copy.confirm}
        defaultValue=""
        name="confirm"
        autoComplete="new-password"
        showLabel={showLabel}
        hideLabel={hideLabel}
        error={errors.confirm}
        errorId="reset-confirm-error"
      />
      <button className="primary-button" type="submit">
        {copy.submit}
        <Icon name="arrow" size={19} />
      </button>
    </form>
  );
}
