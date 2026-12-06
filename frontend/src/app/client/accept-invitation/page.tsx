import type { Metadata } from "next";
import Link from "next/link";
import { AcceptInvitationForm } from "@/components/AcceptInvitationForm";
import { AuthLayout } from "@/components/AuthLayout";
import { dictionaries, titleFor } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "clientInvitation") };
}

export default async function ClientAcceptInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const language = await getLanguage();
  const copy = dictionaries[language];
  const invitation = copy.client.invitation;

  return (
    <AuthLayout
      type="client"
      language={language}
      switcher={<Link href="/client/login">{copy.client.switchAction}</Link>}
    >
      <span className="eyebrow">{copy.client.portal}</span>
      <h2>{invitation.title}</h2>
      <p className="form-intro">{invitation.intro}</p>
      <AcceptInvitationForm
        token={token ?? ""}
        copy={invitation}
        showLabel={copy.client.showPassword}
        hideLabel={copy.client.hidePassword}
      />
    </AuthLayout>
  );
}
