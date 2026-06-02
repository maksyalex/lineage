// Shared types for the Lineage analyser.
// The IM principles map directly to ISO 15489 / ICA characteristics of a trustworthy record.

export type PrincipleKey =
  | "provenance"
  | "authenticity"
  | "reliability"
  | "integrity"
  | "useability";

export interface PrincipleFinding {
  key: PrincipleKey;
  label: string;
  score: number; // 0–100
  verdict: "good" | "warn" | "bad";
  summary: string; // one-line plain-English finding
  evidence: string[]; // bullet evidence pulled from the text
  guidance: string; // what the user should do about it
}

export interface Flag {
  kind:
    | "bias"
    | "misinformation"
    | "disinformation"
    | "manipulation"
    | "uncited_claim"
    | "loaded_language"
    | "missing_context";
  severity: "low" | "med" | "high";
  excerpt: string; // short quote from the source
  note: string; // why this was flagged
}

export interface AnalysisResult {
  // Lifecycle metadata — the analysis is itself a record.
  id: string;
  createdAt: string; // ISO timestamp
  contentHash: string; // sha-256 of the analysed text
  source: string; // user-supplied label, e.g. "Pasted text", URL, etc.
  mode: "demo" | "live";

  // Headline
  overallScore: number; // 0–100
  verdict: "trustworthy" | "use_with_care" | "high_risk";
  headline: string; // one-sentence executive summary

  // Detail
  principles: PrincipleFinding[];
  flags: Flag[];

  // Educational
  recommendations: string[];
  imGlossary: { term: string; definition: string }[];
}

export interface AnalyzeRequest {
  content: string;
  source?: string;
  mode: "demo" | "live";
}
