import type { Metadata } from "next";
import {
  CaseProgress,
  progressFor,
  type CaseProgressStage,
} from "@/components/CaseProgress";
import { ClientDocuments } from "@/components/client/ClientDocuments";
import { Icon } from "@/components/Icon";
import { PageHeading } from "@/components/lawyer/PageHeading";
import { getClientCaseLive } from "@/lib/api/client";
import {
  dictionaries,
  format,
  numberFor,
  pick,
  titleFor,
} from "@/lib/i18n";
import { getLanguage } from "@/lib/language";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLanguage();
  return { title: titleFor(language, "clientDashboard") };
}

export default async function ClientDashboardPage() {
  const language = await getLanguage();
  const copy = dictionaries[language];
  const dashboard = copy.clientDashboard;
  const caseData = await getClientCaseLive(language);

  if (!caseData) {
    return (
      <>
        <PageHeading
          eyebrow={dashboard.eyebrow}
          title={dashboard.title}
          subtitle={dashboard.subtitle}
        />
        <div className="panel empty-note">{dashboard.noCase}</div>
      </>
    );
  }

  const stages: CaseProgressStage[] = caseData.stages.map((stage) => ({
    id: stage.id,
    label: pick(stage.label, language),
    note: pick(stage.note, language),
    state: stage.state,
  }));
  const { reached, total, percent } = progressFor(stages);
  const nextHearing = caseData.nextHearing;

  return (
    <>
      <PageHeading
        eyebrow={dashboard.eyebrow}
        title={dashboard.title}
        subtitle={dashboard.subtitle}
      />

      <div className="case-hero">
        <div>
          <span className="case-id">
            {caseData.id} <i>{pick(caseData.statusLabel, language)}</i>
          </span>
          <h1>{pick(caseData.title, language)}</h1>
          <p>
            <Icon name="briefcase" size={16} />
            {pick(caseData.caseType, language)} <span>•</span>{" "}
            {pick(caseData.court, language)}
          </p>
        </div>
      </div>

      <div className="case-layout">
        {stages.length ? (
          <div className="panel progress-panel">
            <div className="panel-head">
              <div>
                <h2>{dashboard.progressTitle}</h2>
                <p>
                  {format(dashboard.progressSub, {
                    reached: numberFor(language, reached),
                    total: numberFor(language, total),
                  })}
                </p>
              </div>
              <span className="percent">
                {format(dashboard.percent, {
                  value: numberFor(language, percent),
                })}
              </span>
            </div>
            <CaseProgress
              language={language}
              stages={stages}
              completeLabel={dashboard.complete}
            />
          </div>
        ) : (
          <div className="panel empty-note">{dashboard.notConfigured}</div>
        )}

        {nextHearing ? (
          <div className="next-hearing">
            <div className="calendar-large">
              <small>{pick(nextHearing.month, language)}</small>
              <b>{numberFor(language, nextHearing.day)}</b>
              <span>{numberFor(language, nextHearing.year)}</span>
            </div>
            <div>
              <span className="eyebrow">{dashboard.nextHearing}</span>
              <h2>{pick(nextHearing.dateLabel, language)}</h2>
              <p>{pick(nextHearing.place, language)}</p>
              <small className="lawyer-entered">{dashboard.lawyerEntered}</small>
            </div>
          </div>
        ) : (
          <div className="panel empty-note">{dashboard.noHearing}</div>
        )}

        <div className="panel docs-panel">
          <div className="panel-head">
            <div>
              <h2>{dashboard.documentsTitle}</h2>
              <p>{dashboard.documentsSub}</p>
            </div>
            <span className="count-chip">
              {format(dashboard.files, {
                count: numberFor(language, caseData.documents.length),
              })}
            </span>
          </div>
          <ClientDocuments
            documents={caseData.documents}
            language={language}
            download={dashboard.download}
            notice={dashboard.downloadMock}
          />
        </div>

        <div className="panel summaries-panel">
          <div className="panel-head">
            <div>
              <h2>{dashboard.summariesTitle}</h2>
              <p>{dashboard.summariesSub}</p>
            </div>
            <span className="count-chip">
              {format(dashboard.summariesCount, {
                count: numberFor(language, caseData.summaries.length),
              })}
            </span>
          </div>
          {caseData.summaries.length ? (
            <div className="summary-list">
              {caseData.summaries.map((summary) => (
                <div className="summary-row" key={summary.id}>
                  <span>
                    <b>{pick(summary.title, language)}</b>
                    <p>{pick(summary.excerpt, language)}</p>
                    <small>{pick(summary.publishedOn, language)}</small>
                  </span>
                  <span>
                    <em className="approved-badge">{dashboard.approved}</em>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-note">{dashboard.noSummaries}</p>
          )}
          <p className="summary-note">{dashboard.onlyApproved}</p>
        </div>
      </div>
    </>
  );
}
