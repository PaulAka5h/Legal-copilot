import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { clientLogin } from "@/app/actions";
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
  return { title: titleFor(language, "clientLogin") };
}

export default async function ClientLoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.role === "client" ? "/client/dashboard" : "/lawyer/dashboard");
  }

  const language = await getLanguage();
  const copy = dictionaries[language].client;

  return (
    <AuthLayout
      type="client"
      language={language}
      switcher={<Link href="/lawyer/login">{copy.switchAction}</Link>}
    >
      <span className="eyebrow">{copy.portal}</span>
      <h2>{copy.title}</h2>
      <p className="form-intro">{copy.intro}</p>
      <LoginForm action={clientLogin}>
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
        <button className="primary-button" type="submit">
          {copy.submit}
          <Icon name="arrow" size={19} />
        </button>
      </LoginForm>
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
