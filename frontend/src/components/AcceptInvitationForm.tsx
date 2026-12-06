"use client";

import { useActionState } from "react";
import { acceptClientInvitation, type AcceptInvitationState } from "@/app/actions";
import { PasswordField } from "@/components/PasswordField";
import { Icon } from "@/components/Icon";
import type { Dictionary } from "@/lib/i18n";

export function AcceptInvitationForm({
  token,
  copy,
  showLabel,
  hideLabel,
}: {
  token: string;
  copy: Dictionary["client"]["invitation"];
  showLabel: string;
  hideLabel: string;
}) {
  const [state, formAction] = useActionState<AcceptInvitationState, FormData>(
    acceptClientInvitation,
    null,
  );
  const errors = state?.status === "invalid" ? state.errors : {};

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />
      {state?.status === "unavailable" ? (
        <p className="form-error" role="alert">
          {state.message}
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
        errorId="invitation-password-error"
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
        errorId="invitation-confirm-error"
      />
      <button className="primary-button" type="submit">
        {copy.submit}
        <Icon name="arrow" size={19} />
      </button>
    </form>
  );
}
