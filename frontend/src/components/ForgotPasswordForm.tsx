"use client";

import { useState } from "react";
import { Field } from "./Field";
import { Icon } from "./Icon";

export function ForgotPasswordForm({
  emailLabel,
  submitLabel,
  sentLabel,
}: {
  emailLabel: string;
  submitLabel: string;
  sentLabel: string;
}) {
  const [sent, setSent] = useState(false);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <Field label={emailLabel} icon="mail">
        <input
          type="email"
          name="email"
          aria-label={emailLabel}
          autoComplete="email"
          required
        />
      </Field>
      {sent ? (
        <p className="form-success" role="status">
          {sentLabel}
        </p>
      ) : null}
      <button className="primary-button" type="submit">
        {submitLabel}
        <Icon name="arrow" size={19} />
      </button>
    </form>
  );
}
