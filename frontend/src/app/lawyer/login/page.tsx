import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { lawyerLogin } from "@/app/actions";
import { AuthLayout } from "@/components/AuthLayout";
import { Field } from "@/components/Field";
import { Icon } from "@/components/Icon";
import { LoginForm } from "@/components/MockLoginForm";
import { PasswordField } from "@/components/PasswordField";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";
import { getSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "lawyerLogin") };
}

export default async function LawyerLoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "lawyer" ? "/lawyer/dashboard" : "/client/dashboard");
  }

  const language = await getLanguage();
  const copy = dictionaries[language].lawyer;

  return (
    <AuthLayout
      type="lawyer"
      language={language}
      switcher={
        <>
          <Link href="/client/login">{copy.switchAction}</Link>
          <span className="mt-3 block">
            {copy.newHere}{" "}
            <Link href="/lawyer/signup">{copy.createAccount}</Link>
          </span>
        </>
      }
    >
      <span className="eyebrow">{copy.portal}</span>
      <h2>{copy.welcome}</h2>
      <p className="form-intro">{copy.intro}</p>
      <LoginForm action={lawyerLogin}>
        <Field label={copy.email} icon="mail">
          <input
            type="email"
            name="email"
            aria-label={copy.email}
            autoComplete="email"
            required
          />
        </Field>
        <PasswordField
          label={copy.password}
          ariaLabel={copy.password}
          defaultValue=""
          showLabel={copy.showPassword}
          hideLabel={copy.hidePassword}
        />
        <Field label={copy.mfaCode} icon="lock">
          <input
            name="mfaCode"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            aria-label={copy.mfaCode}
            autoComplete="one-time-code"
          />
        </Field>
        <div className="form-row">
          <Link className="text-link" href="/lawyer/forgot-password">
            {copy.forgot}
          </Link>
        </div>
        <button className="primary-button" type="submit">
          {copy.signIn}
          <Icon name="arrow" size={19} />
        </button>
      </LoginForm>
    </AuthLayout>
  );
}
