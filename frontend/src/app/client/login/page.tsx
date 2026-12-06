import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { clientLogin } from "@/app/actions";
import { AuthLayout } from "@/components/AuthLayout";
import { Icon } from "@/components/Icon";
import { LoginForm } from "@/components/LoginForm";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";
import { SAMPLE_CLIENT_LOGIN } from "@/lib/sample";
import { getSession, isMockAuthEnabled } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "clientLogin") };
}

export default async function ClientLoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "client" ? "/client/dashboard" : "/lawyer/dashboard");
  }

  const language = await getLanguage();
  const copy = dictionaries[language].client;
  const common = dictionaries[language].common;

  return (
    <AuthLayout
      type="client"
      language={language}
      switcher={<Link href="/lawyer/login">{copy.switchAction}</Link>}
    >
      <span className="eyebrow">{copy.portal}</span>
      <h2>{copy.title}</h2>
      <p className="form-intro">{copy.intro}</p>
      {isMockAuthEnabled() ? <p className="mock-note">{common.mockNotice}</p> : null}
      <LoginForm
        action={clientLogin}
        identifier={{
          label: copy.clientId,
          icon: "user",
          name: "clientId",
          autoComplete: "username",
          defaultValue: SAMPLE_CLIENT_LOGIN.clientId,
        }}
        password={{
          label: copy.password,
          autoComplete: "current-password",
          defaultValue: SAMPLE_CLIENT_LOGIN.password,
        }}
        forgot={{ href: "/forgot-password", label: copy.forgot }}
        submitLabel={copy.submit}
        errorMessage={copy.loginError}
      />
      <div className="help-note">
        <Icon name="user" size={17} />
        <span>{copy.noAccountNote}</span>
      </div>
      <div className="help-note">
        <Icon name="lock" size={17} />
        <span>
          {copy.helpTitle}
          <small>{copy.helpBody}</small>
        </span>
      </div>
    </AuthLayout>
  );
}
