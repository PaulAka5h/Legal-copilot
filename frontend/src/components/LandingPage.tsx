"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { dictionaries, type Language } from "@/lib/i18n";

const VIDEO_IDS = {
  lawyer: "dQw4w9WgXcQ",
  client: "dQw4w9WgXcQ",
} as const;

export function LandingPage({ language }: { language: Language }) {
  const [audience, setAudience] = useState<"lawyer" | "client">("lawyer");
  const copy = dictionaries[language];
  const text = language === "bn"
    ? {
        headline: "আইনজীবী ও মক্কেলের জন্য একটি নিরাপদ কেস প্ল্যাটফর্ম",
        body: "PokkhoAI মামলার তথ্য, শুনানি ও নথি সংগঠিত রাখতে সহায়তা করে।",
        lawyer: "আমি একজন আইনজীবী",
        client: "আমি একজন মক্কেল",
        login: "লগ ইন",
      }
    : {
        headline: "One secure workspace for lawyers and clients",
        body: "PokkhoAI helps organize case facts, hearings, documents and client updates.",
        lawyer: "I'm a lawyer",
        client: "I'm a client",
        login: "Log in",
      };

  return (
    <main className="landing-page" lang={language}>
      <header className="landing-header">
        <BrandLogo priority />
        <LanguageToggle language={language} compact />
      </header>
      <div className="landing-grid">
        <section className="landing-copy">
          <span className="eyebrow">{copy.brand.name}</span>
          <h1>{text.headline}</h1>
          <p>{text.body}</p>
          <div className="landing-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={audience === "lawyer"} onClick={() => setAudience("lawyer")}>
              {text.lawyer}
            </button>
            <button type="button" role="tab" aria-selected={audience === "client"} onClick={() => setAudience("client")}>
              {text.client}
            </button>
          </div>
          <Link className="primary-button fit" href={audience === "lawyer" ? "/lawyer/login" : "/client/login"}>
            {text.login}
          </Link>
        </section>
        <section className="landing-video">
          <div className="landing-video-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_IDS[audience]}`}
              title={audience === "lawyer" ? text.lawyer : text.client}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      </div>
    </main>
  );
}
