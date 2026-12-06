import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { Icon } from "@/components/Icon";
import { LawyerShell } from "@/components/lawyer/LawyerShell";
import { PageHeading } from "@/components/lawyer/PageHeading";
import { getLawyerProfile, listMatters } from "@/lib/api/lawyer";
import { pick } from "@/lib/i18n";
import { getLanguage } from "@/lib/language";
import { getSession } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return {
    title:
      language === "bn" ? "আমার প্রোফাইল | PokkhoAI" : "My Profile | PokkhoAI",
  };
}

export default async function ProfilePage() {
  const session = await getSession();

  if (!session) redirect("/lawyer/login");
  if (session.role !== "lawyer") redirect("/client/dashboard");

  const language = await getLanguage();
  const [profile, matters] = await Promise.all([
    getLawyerProfile(),
    listMatters(),
  ]);
  const labels =
    language === "bn"
      ? {
          eyebrow: "প্রোফাইল",
          title: "আমার প্রোফাইল",
          subtitle: "আপনার আইনজীবী অ্যাকাউন্টের তথ্য।",
          name: "নাম",
          email: "ইমেইল",
          logout: "লগ আউট",
        }
      : {
          eyebrow: "Profile",
          title: "My Profile",
          subtitle: "Your lawyer account details.",
          name: "Name",
          email: "Email",
          logout: "Log out",
        };

  return (
    <LawyerShell
      language={language}
      profile={profile}
      matterCount={matters.length}
    >
      <PageHeading
        eyebrow={labels.eyebrow}
        title={labels.title}
        subtitle={labels.subtitle}
      />

      <section className="panel">
        <dl className="profile-list">
          <div>
            <dt>{labels.name}</dt>
            <dd>{pick(profile.name, language)}</dd>
          </div>
          <div>
            <dt>{labels.email}</dt>
            <dd>{profile.email}</dd>
          </div>
        </dl>

        <form action={signOut} className="mt-6">
          <button className="outline-button" type="submit">
            <Icon name="logout" size={17} />
            {labels.logout}
          </button>
        </form>
      </section>
    </LawyerShell>
  );
}
