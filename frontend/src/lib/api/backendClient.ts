/** Client for communicating with the PokkhoAI FastAPI backend (port 8000). */

const BACKEND_URL = (
  process.env.BACKEND_URL ||
  process.env.BACKEND_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/$/, "");

export type ProblemDetails = {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  request_id?: string;
};

export type BackendResult<T> =
  | {
      ok: true;
      status: number;
      data: T;
      problem: null;
      setCookie: string | null;
    }
  | {
      ok: false;
      status: number;
      data: null;
      problem: ProblemDetails;
      setCookie: string | null;
    };

export type BackendRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  cookie?: string | null;
  origin?: string | null;
  headers?: Record<string, string>;
};

export function backendBaseUrl() {
  return BACKEND_URL;
}

export async function backendRequest<T>(
  path: string,
  options: BackendRequestOptions = {},
): Promise<BackendResult<T>> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.headers,
  };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.cookie) headers.Cookie = options.cookie;
  if (options.origin) headers.Origin = options.origin;

  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
    });
  } catch {
    return {
      ok: false,
      status: 503,
      data: null,
      problem: {
        title: "Backend unavailable",
        detail: "The backend service could not be reached.",
        status: 503,
      },
      setCookie: null,
    };
  }

  const setCookie =
    response.headers.getSetCookie?.().at(0) ?? response.headers.get("set-cookie");
  let data: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text) as unknown;
    } catch {
      data = null;
    }
  }

  if (response.ok) {
    return {
      ok: true,
      status: response.status,
      data: data as T,
      problem: null,
      setCookie,
    };
  }

  return {
    ok: false,
    status: response.status,
    data: null,
    problem:
      data && typeof data === "object"
        ? (data as ProblemDetails)
        : {
            title: response.statusText || "Request failed",
            status: response.status,
          },
    setCookie,
  };
}

/** Returns true when the session cookie is syntactically present and not a mock value. */
export function isUsableSessionCookie(value: string | undefined): value is string {
  return Boolean(value) && !value?.startsWith("mock.");
}

export type LegalSearchResult = {
  chunk_id: string;
  act_name: string;
  act_year?: string;
  section?: string;
  provision_label?: string;
  score: number;
  retrieval_type: string;
  text: string;
  source_url: string;
};

export type LegalSearchResponse = {
  query: string;
  total_results: number;
  results: LegalSearchResult[];
};

export async function queryLegalKnowledgeBase(
  query: string,
  topK = 5,
  actId?: string,
): Promise<LegalSearchResponse | null> {
  try {
    const params = new URLSearchParams({
      q: query,
      top_k: String(topK),
    });
    if (actId) params.append("act_id", actId);

    const res = await fetch(`${BACKEND_URL}/api/v1/legal-kb/search?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) return null;
    return (await res.json()) as LegalSearchResponse;
  } catch (err) {
    console.error("Failed to query backend legal knowledge base:", err);
    return null;
  }
}

export type BackendTimelineEvent = {
  id: string;
  event_date: string;
  raw_date_text: string;
  title: string;
  description: string;
  actor: string;
  source_page: number;
  confidence: string;
  is_anomaly: boolean;
  anomaly_reason?: string;
};

export type BackendCaseAnalysis = {
  id: string;
  case_id: string;
  version: number;
  client_position: string;
  factual_summary: string;
  legal_issues: string[];
  claims: Array<{
    id: string;
    text: string;
    claim_type: string;
    confidence_label: string;
    needs_lawyer_review: boolean;
    sources: Array<{
      document_name: string;
      page_number: number;
      quote: string;
      source_url?: string;
    }>;
  }>;
  timeline: BackendTimelineEvent[];
  contradictions: Array<{
    id: string;
    issue: string;
    statement_a: string;
    source_a_document: string;
    source_a_page: number;
    statement_b: string;
    source_b_document: string;
    source_b_page: number;
    severity: string;
    analysis: string;
  }>;
  gaps: Array<{
    id: string;
    missing_item: string;
    statutory_requirement: string;
    impact: string;
  }>;
  citations: Array<{
    act_id: string;
    act_name: string;
    section: string;
    section_title: string;
    relevance_reason: string;
    source_url: string;
  }>;
  suggested_next_steps: string[];
  review_status: string;
};

export async function fetchCaseAnalysis(caseId: string): Promise<BackendCaseAnalysis | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/cases/${encodeURIComponent(caseId)}/analysis`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as BackendCaseAnalysis;
  } catch (err) {
    console.error("Failed to fetch backend case analysis:", err);
    return null;
  }
}

export async function fetchCaseTimeline(caseId: string): Promise<BackendTimelineEvent[]> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/cases/${encodeURIComponent(caseId)}/timeline`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) return [];
    return (await res.json()) as BackendTimelineEvent[];
  } catch (err) {
    console.error("Failed to fetch backend case timeline:", err);
    return [];
  }
}
