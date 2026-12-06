import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout";
import { ForgotPasswordForm } from "@/components/ForgotPasswordForm";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "lawyerForgot") };
}

export default async function LawyerForgotPasswordPage() {
  const language = await getLanguage();
  const copy = dictionaries[language];
  const forgot = copy.forgotPassword;

  return (
    <AuthLayout
      type="lawyer"
      language={language}
      switcher={<Link href="/lawyer/login">{forgot.back}</Link>}
    >
      <span className="eyebrow">{copy.lawyer.portal}</span>
      <h2>{forgot.title}</h2>
      <p className="form-intro">{forgot.intro}</p>
      <ForgotPasswordForm copy={forgot} />
    </AuthLayout>
  );
}
