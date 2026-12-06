import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "lawyerReset") };
}

export default async function LawyerResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const language = await getLanguage();
  const copy = dictionaries[language];
  const reset = copy.resetPassword;

  return (
    <AuthLayout
      type="lawyer"
      language={language}
      switcher={<Link href="/lawyer/login">{copy.forgotPassword.back}</Link>}
    >
      <span className="eyebrow">{copy.lawyer.portal}</span>
      <h2>{reset.title}</h2>
      <p className="form-intro">{reset.intro}</p>
      <ResetPasswordForm
        token={token ?? ""}
        copy={reset}
        showLabel={copy.lawyer.showPassword}
        hideLabel={copy.lawyer.hidePassword}
      />
    </AuthLayout>
  );
}
