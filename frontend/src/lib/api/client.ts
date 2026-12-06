import "server-only";

import {
  clientCase,
  clientProfile,
  storedSummaries,
} from "@/lib/mock/client";
import { backendRequest } from "@/lib/api/backendClient";
import { getSession, sessionCookieHeader } from "@/lib/session";

export type Localized = { en: string; bn: string };
export type StageState = "complete" | "current" | "upcoming";

export type ClientProfile = {
  name: Localized;
};

export type CaseStage = {
  id: string;
  label: Localized;
  note: Localized;
  state: StageState;
};

export type LawyerContact = {
  name: Localized;
  firm: Localized;
  phone: string;
  email: string;
};

export type NextHearing = {
  day: number;
  month: Localized;
  year: number;
  place: Localized;
  dateLabel: Localized;
};

export type SharedDocument = {
  id: string;
  format: "PDF";
  name: Localized;
  size: Localized;
  sharedOn: Localized;
};

export type ClientSummary = {
  id: string;
  title: Localized;
  excerpt: Localized;
  publishedOn: Localized;
};

export type ClientSummarySectionId =
  | "keyNotes"
  | "laws"
  | "risks"
  | "rights"
  | "notes"
  | "nextSteps";

export type ClientSummarySection = {
  id: ClientSummarySectionId;
  text: Localized;
};

export type ClientSummaryDetail = ClientSummary & {
  sections: ClientSummarySection[];
};

export type ClientCase = {
  id: string;
  title: Localized;
  statusLabel: Localized;
  caseType: Localized;
  court: Localized;
  hearingNumber: number;
  stages: CaseStage[];
  nextHearing: NextHearing | null;
  lawyer: LawyerContact;
  documents: SharedDocument[];
  summaries: ClientSummary[];
};

function approvedSummaries(): ClientSummary[] {
  return storedSummaries
    .filter(
      (summary) =>
        summary.status === "approved" &&
        (summary.caseId ?? clientCase.id) === clientCase.id,
    )
    .map(({ id, title, excerpt, publishedOn }) => ({
      id,
      title,
      excerpt,
      publishedOn,
    }));
}

function defaultSections(summary: ClientSummary): ClientSummarySection[] {
  return [
    { id: "keyNotes", text: summary.excerpt },
    {
      id: "laws",
      text: {
        en: "No legal provision is shared in this update. Ask your lawyer if you need the legal basis explained.",
        bn: "এই আপডেটে কোনো আইনি ধারা শেয়ার করা হয়নি। আইনি ভিত্তি বুঝতে চাইলে আপনার আইনজীবীকে জিজ্ঞাসা করুন।",
      },
    },
    {
      id: "risks",
      text: {
        en: "Your lawyer has reviewed what this means for your case. Ask about anything that affects you.",
        bn: "এটি আপনার মামলার জন্য কী অর্থ বহন করে, আপনার আইনজীবী তা পর্যালোচনা করেছেন। আপনার ওপর প্রভাব ফেলে এমন কিছু থাকলে জিজ্ঞাসা করুন।",
      },
    },
    {
      id: "rights",
      text: {
        en: "You have the right to be kept informed and to ask your lawyer questions.",
        bn: "তথ্য জানার এবং আপনার আইনজীবীকে প্রশ্ন করার অধিকার আপনার আছে।",
      },
    },
    {
      id: "notes",
      text: {
        en: "This is a short update approved for you by your lawyer.",
        bn: "এটি আপনার আইনজীবীর অনুমোদিত একটি সংক্ষিপ্ত আপডেট।",
      },
    },
    {
      id: "nextSteps",
      text: {
        en: "Contact your lawyer if you need help with the next step.",
        bn: "পরবর্তী ধাপে সহায়তা প্রয়োজন হলে আপনার আইনজীবীর সাথে যোগাযোগ করুন।",
      },
    },
  ];
}

export function getClientProfile(): ClientProfile {
  return clientProfile;
}

export function getClientCase(): ClientCase {
  return { ...clientCase, summaries: approvedSummaries() };
}

export function getApprovedSummary(
  summaryId: string,
): ClientSummaryDetail | null {
  const summary = storedSummaries.find(
    (item) =>
      item.id === summaryId &&
      item.status === "approved" &&
      (item.caseId ?? clientCase.id) === clientCase.id,
  );

  if (!summary) return null;

  return {
    id: summary.id,
    title: summary.title,
    excerpt: summary.excerpt,
    publishedOn: summary.publishedOn,
    sections:
      summary.sections && summary.sections.length > 0
        ? summary.sections
        : defaultSections(summary),
  };
}

export function downloadClientSummary(): { status: "NOT_CONFIGURED" } {
  return { status: "NOT_CONFIGURED" };
}


type BackendClientCase = {
  id: string;
  title: string;
  status: "draft" | "open" | "on_hold" | "closed";
  case_type: string;
  court: string | null;
};

type BackendHearing = {
  id: string;
  scheduled_at: string;
  purpose: string | null;
  court_room: string | null;
};

type BackendUpdate = {
  id: string;
  version: number;
  title: string;
  body: string;
  language: "en" | "bn";
  published_at: string | null;
};

type BackendDocument = {
  id: string;
  document_id: string;
  display_name: string;
  shared_at: string;
};

function localized(value: string): Localized {
  return { en: value, bn: value };
}

export async function getClientProfileLive(): Promise<ClientProfile | null> {
  const user = await getSession();
  if (!user) return null;
  return { name: localized(user.full_name) };
}

export async function getClientCaseLive(
  language: "en" | "bn",
): Promise<ClientCase | null> {
  const cookie = await sessionCookieHeader();
  if (!cookie) return null;

  const cases = await backendRequest<BackendClientCase[]>("/api/v1/client/cases", {
    cookie,
  });
  if (!cases.ok || cases.data.length === 0) return null;

  const current = cases.data[0];
  const base = `/api/v1/client/cases/${encodeURIComponent(current.id)}`;
  const [hearing, updates, documents] = await Promise.all([
    backendRequest<BackendHearing | null>(`${base}/hearing`, { cookie }),
    backendRequest<BackendUpdate[]>(`${base}/updates`, { cookie }),
    backendRequest<BackendDocument[]>(`${base}/documents`, { cookie }),
  ]);

  const locale = language === "bn" ? "bn-BD" : "en-GB";
  const dateLabel = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Dhaka",
    }).format(new Date(value));

  const nextHearing = hearing.ok && hearing.data
    ? (() => {
        const date = new Date(hearing.data.scheduled_at);
        return {
          day: date.getDate(),
          month: localized(
            new Intl.DateTimeFormat(locale, {
              month: "short",
              timeZone: "Asia/Dhaka",
            }).format(date),
          ),
          year: date.getFullYear(),
          place: localized(hearing.data.court_room ?? "—"),
          dateLabel: localized(dateLabel(hearing.data.scheduled_at)),
        };
      })()
    : null;

  return {
    id: current.id,
    title: localized(current.title),
    statusLabel: localized(current.status),
    caseType: localized(current.case_type),
    court: localized(current.court ?? "—"),
    hearingNumber: 0,
    stages: [],
    nextHearing,
    lawyer: {
      name: localized("—"),
      firm: localized("—"),
      phone: "",
      email: "",
    },
    documents: documents.ok
      ? documents.data.map((row) => ({
          id: row.id,
          format: "PDF" as const,
          name: localized(row.display_name),
          size: localized(""),
          sharedOn: localized(dateLabel(row.shared_at)),
        }))
      : [],
    summaries: updates.ok
      ? updates.data.map((row) => ({
          id: row.id,
          title: localized(row.title),
          excerpt: localized(row.body),
          publishedOn: localized(
            row.published_at ? dateLabel(row.published_at) : "—",
          ),
        }))
      : [],
  };
}
