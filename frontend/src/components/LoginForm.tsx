"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { LoginState } from "@/lib/session";
import { Icon, type IconName } from "./Icon";

type LoginField = {
  label: string;
  icon: IconName;
  name: string;
  type?: "text" | "email";
  autoComplete: string;
  defaultValue: string;
};

export function LoginForm({
  action,
  identifier,
  password,
  passwordToggle,
  forgot,
  rememberLabel,
  submitLabel,
  errorMessage,
}: {
  action: () => Promise<LoginState>;
  identifier: LoginField;
  password: {
    label: string;
    autoComplete: string;
    defaultValue: string;
  };
  passwordToggle?: { show: string; hide: string };
  forgot?: { href: string; label: string };
  rememberLabel?: string;
  submitLabel: string;
  errorMessage: string;
}) {
  const [identifierValue, setIdentifierValue] = useState(identifier.defaultValue);
  const [passwordValue, setPasswordValue] = useState(password.defaultValue);
  const [identifierInvalid, setIdentifierInvalid] = useState(false);
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setError(null);

    try {
      const result = await action();
      if (result?.status === "NOT_CONFIGURED") {
        setIdentifierInvalid(true);
        setPasswordInvalid(true);
        setError(errorMessage);
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="field">
        <span className="field-label">{identifier.label}</span>
        <span
          className={`input-wrap ${identifierInvalid ? "border-red-500!" : ""}`}
        >
          <Icon name={identifier.icon} size={18} />
          <input
            type={identifier.type ?? "text"}
            name={identifier.name}
            value={identifierValue}
            onChange={(event) => {
              setIdentifierValue(event.target.value);
              if (identifierInvalid) setIdentifierInvalid(false);
            }}
            aria-label={identifier.label}
            aria-invalid={identifierInvalid || undefined}
            autoComplete={identifier.autoComplete}
          />
        </span>
      </label>

      <label className="field">
        <span className="field-label">{password.label}</span>
        <span
          className={`input-wrap ${passwordInvalid ? "border-red-500!" : ""}`}
        >
          <Icon name="lock" size={18} />
          <input
            type={visible ? "text" : "password"}
            name="password"
            value={passwordValue}
            onChange={(event) => {
              setPasswordValue(event.target.value);
              if (passwordInvalid) setPasswordInvalid(false);
            }}
            aria-label={password.label}
            aria-invalid={passwordInvalid || undefined}
            autoComplete={password.autoComplete}
          />
          {passwordToggle ? (
            <button
              type="button"
              className="field-action"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? passwordToggle.hide : passwordToggle.show}
            >
              <Icon name="eye" size={18} />
            </button>
          ) : null}
        </span>
      </label>

      {forgot ? (
        <Link className="forgot-link" href={forgot.href}>
          {forgot.label}
        </Link>
      ) : null}

      {rememberLabel ? (
        <div className="form-row">
          <label className="check-label">
            <input type="checkbox" name="remember" defaultChecked />
            <span>
              <Icon name="check" size={13} />
            </span>
            {rememberLabel}
          </label>
        </div>
      ) : null}

      <button className="primary-button" type="submit" disabled={pending}>
        {submitLabel}
        <Icon name="arrow" size={19} />
      </button>

      {error ? (
        <p className="form-error" role="alert" style={{ marginTop: 12 }}>
          {error}
        </p>
      ) : null}
    </form>
  );
}
