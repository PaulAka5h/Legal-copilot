import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { lawyerLogin } from "@/app/actions";
import { AuthLayout } from "@/components/AuthLayout";
import { LoginForm } from "@/components/LoginForm";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";
import { SAMPLE_LAWYER_LOGIN } from "@/lib/sample";
import { getSession, isMockAuthEnabled } from "@/lib/session";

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
  const common = dictionaries[language].common;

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
      {isMockAuthEnabled() ? <p className="mock-note">{common.mockNotice}</p> : null}
      <LoginForm
        action={lawyerLogin}
        identifier={{
          label: copy.email,
          icon: "mail",
          name: "email",
          type: "email",
          autoComplete: "email",
          defaultValue: SAMPLE_LAWYER_LOGIN.email,
        }}
        password={{
          label: copy.password,
          autoComplete: "current-password",
          defaultValue: SAMPLE_LAWYER_LOGIN.password,
        }}
        passwordToggle={{
          show: copy.showPassword,
          hide: copy.hidePassword,
        }}
        forgot={{ href: "/forgot-password", label: copy.forgot }}
        rememberLabel={copy.remember}
        submitLabel={copy.signIn}
        errorMessage={copy.loginError}
      />
    </AuthLayout>
  );
}
