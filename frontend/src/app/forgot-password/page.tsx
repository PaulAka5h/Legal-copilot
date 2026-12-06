import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "forgotPassword") };
}

export default async function ForgotPasswordPage() {
  const language = await getLanguage();
  const copy = dictionaries[language].forgotPassword;

  return (
    <AuthLayout
      type="lawyer"
      language={language}
      switcher={<Link href="/lawyer/login">{copy.back}</Link>}
    >
      <span className="eyebrow">{copy.eyebrow}</span>
      <h2>{copy.title}</h2>
      <p className="form-intro">{copy.intro}</p>
      <ForgotPasswordForm
        emailLabel={copy.email}
        submitLabel={copy.submit}
        sentLabel={copy.sent}
      />
    </AuthLayout>
  );
}
