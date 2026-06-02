import type {
  AnalysisResult,
  Flag,
  PrincipleFinding,
  PrincipleKey,
} from "./types";

// ---------- Word lists (lightweight, demo-grade) ----------

const LOADED_WORDS = [
  "shocking", "devastating", "outrageous", "disaster", "catastrophic",
  "stunning", "unbelievable", "miracle", "horrific", "scandal",
  "explosive", "bombshell", "slammed", "destroyed", "obliterated",
  "wokе", "radical", "extremist", "tyrannical", "elites",
];

const HEDGE_WORDS = [
  "some say", "many believe", "people are saying", "sources suggest",
  "it is claimed", "reportedly", "allegedly", "studies show",
  "experts agree", "everyone knows",
];

const ABSOLUTES = [
  "always", "never", "everyone", "no one", "100%", "guaranteed",
  "proven", "undeniable", "definitely", "without a doubt",
];

const CITATION_PATTERNS = [
  /https?:\/\/\S+/gi,
  /\[\d+\]/g,
  /\bdoi:\s*\S+/gi,
  /\((?:[A-Z][a-z]+(?:\s+(?:and|&)\s+[A-Z][a-z]+)?,?\s*\d{4})\)/g, // (Smith, 2022) / (Smith and Jones 2022)
  /\baccording to\b/gi,
  /\bcited in\b/gi,
];

const PERSPECTIVE_MARKERS = [
  "however", "on the other hand", "critics argue", "opponents",
  "counter", "alternatively", "in contrast", "but", "although",
];

const DATE_PATTERNS = [
  /\b(19|20)\d{2}\b/, // year
  /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}/i,
];

// ---------- Helpers ----------

function countMatches(text: string, list: string[]): { count: number; hits: string[] } {
  const lower = text.toLowerCase();
  const hits: string[] = [];
  for (const w of list) {
    const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}\\b`, "gi");
    const m = lower.match(re);
    if (m) hits.push(`${w} (×${m.length})`);
  }
  return { count: hits.length, hits };
}

function countRegex(text: string, patterns: RegExp[]): number {
  let total = 0;
  for (const p of patterns) {
    const m = text.match(p);
    if (m) total += m.length;
  }
  return total;
}

function clamp(n: number, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, n));
}

function verdictFor(score: number): "good" | "warn" | "bad" {
  if (score >= 70) return "good";
  if (score >= 40) return "warn";
  return "bad";
}

function pickExcerpt(text: string, needle: string, span = 80): string {
  const idx = text.toLowerCase().indexOf(needle.toLowerCase());
  if (idx === -1) return needle;
  const start = Math.max(0, idx - span);
  const end = Math.min(text.length, idx + needle.length + span);
  return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

// ---------- Principle scorers ----------

function scoreProvenance(text: string): PrincipleFinding {
  const citations = countRegex(text, CITATION_PATTERNS);
  const hedge = countMatches(text, HEDGE_WORDS);
  const words = text.split(/\s+/).filter(Boolean).length || 1;
  const density = citations / (words / 200); // citations per ~200 words

  let score = clamp(40 + density * 25 - hedge.count * 6);
  const evidence: string[] = [];
  if (citations > 0) evidence.push(`${citations} citation-like reference(s) detected`);
  else evidence.push("No URLs, citations or attributed sources found");
  if (hedge.count) evidence.push(`Vague attribution: ${hedge.hits.slice(0, 3).join(", ")}`);

  return {
    key: "provenance",
    label: "Provenance",
    score,
    verdict: verdictFor(score),
    summary:
      citations === 0
        ? "Origin of claims is not visible — cannot trace where information came from."
        : `Cites ${citations} source(s); chain back to origin is partially traceable.`,
    evidence,
    guidance:
      "Demand attributable sources. A trustworthy record names its author, date, and origin so claims can be traced.",
  };
}

function scoreAuthenticity(text: string): PrincipleFinding {
  const dates = countRegex(text, DATE_PATTERNS);
  const hasAuthor = /\bby\s+[A-Z][a-z]+/.test(text) || /author[:\s]/i.test(text);
  const hasOrg = /\b(reuters|associated press|bbc|nature|ieee|nasa|who|cdc|abs|abc news|guardian)\b/i.test(
    text
  );
  let score = 35 + (dates ? 18 : 0) + (hasAuthor ? 22 : 0) + (hasOrg ? 25 : 0);
  score = clamp(score);

  const evidence: string[] = [];
  evidence.push(dates ? `Date markers present (${dates})` : "No verifiable date/time markers");
  evidence.push(hasAuthor ? "Author attribution detected" : "No named author");
  if (hasOrg) evidence.push("Recognised publisher/organisation referenced");

  return {
    key: "authenticity",
    label: "Authenticity",
    score,
    verdict: verdictFor(score),
    summary: hasAuthor || hasOrg
      ? "Content carries identifying markers (author/publisher/date) consistent with an authentic record."
      : "Author, publisher and date are unclear — authenticity cannot be confirmed.",
    evidence,
    guidance:
      "A genuine record proves it is what it claims to be. Look for author, date, publisher and (ideally) a verifiable digital signature.",
  };
}

function scoreReliability(text: string): PrincipleFinding {
  const loaded = countMatches(text, LOADED_WORDS);
  const absolutes = countMatches(text, ABSOLUTES);
  const numeric = (text.match(/\b\d+(\.\d+)?%?\b/g) || []).length;
  const balanced = PERSPECTIVE_MARKERS.some((p) => text.toLowerCase().includes(p));

  let score = 70 - loaded.count * 7 - absolutes.count * 8 + (balanced ? 10 : -10) + (numeric > 0 ? 5 : -5);
  score = clamp(score);

  const evidence: string[] = [];
  if (loaded.count) evidence.push(`Emotive / loaded language: ${loaded.hits.slice(0, 3).join(", ")}`);
  if (absolutes.count) evidence.push(`Absolute claims: ${absolutes.hits.slice(0, 3).join(", ")}`);
  evidence.push(balanced ? "Multiple perspectives acknowledged" : "Single-perspective framing");
  evidence.push(numeric > 0 ? `Quantitative claims present (${numeric})` : "No verifiable numbers");

  return {
    key: "reliability",
    label: "Reliability",
    score,
    verdict: verdictFor(score),
    summary: loaded.count + absolutes.count > 3
      ? "Heavy use of emotive or absolute language reduces reliability."
      : "Tone is measured; claims appear proportional to evidence presented.",
    evidence,
    guidance:
      "A reliable record represents the transaction accurately and completely. Strip back rhetoric and check whether the underlying facts hold.",
  };
}

function scoreIntegrity(text: string): PrincipleFinding {
  // Heuristic: AI-generated text patterns + signs of editing
  const aiTells = [
    /\bas an ai\b/i,
    /\bI cannot\b/i,
    /\bin conclusion\b/i,
    /\bfurthermore\b/i,
    /\bdelve into\b/i,
    /\btapestry\b/i,
  ];
  const aiHits = aiTells.filter((r) => r.test(text)).length;
  const truncation = /\.\.\.$|\[\.\.\.\]|\[truncated\]/i.test(text);
  const inconsistentCase = /[A-Z]{6,}/.test(text);

  let score = 80 - aiHits * 8 - (truncation ? 15 : 0) - (inconsistentCase ? 5 : 0);
  score = clamp(score);

  const evidence: string[] = [];
  if (aiHits) evidence.push(`${aiHits} pattern(s) commonly seen in AI-generated text`);
  if (truncation) evidence.push("Content appears truncated or excerpted");
  if (inconsistentCase) evidence.push("Unusual capitalisation suggests possible editing/emphasis");
  if (!aiHits && !truncation && !inconsistentCase)
    evidence.push("No obvious tampering, truncation or generation tells");

  return {
    key: "integrity",
    label: "Integrity",
    score,
    verdict: verdictFor(score),
    summary:
      aiHits > 0
        ? "Likely AI-generated or paraphrased — original may differ in important ways."
        : "Content appears complete and unaltered at the textual level.",
    evidence,
    guidance:
      "Integrity means the record is complete and unaltered. Compare to the original; AI paraphrases can introduce subtle changes.",
  };
}

function scoreUseability(text: string): PrincipleFinding {
  const words = text.split(/\s+/).filter(Boolean).length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length || 1;
  const avgLen = words / sentences;
  const hasContext = /\b(because|due to|in order to|context|background)\b/i.test(text);
  const hasStructure = /\n/.test(text) || /^[-*•]/m.test(text);

  let score = 50 + (hasContext ? 20 : -10) + (hasStructure ? 10 : 0);
  if (avgLen > 35) score -= 10; // wall of text
  if (words < 20) score -= 25; // too thin to be useful
  score = clamp(score);

  const evidence: string[] = [];
  evidence.push(`${words} words, ~${Math.round(avgLen)} words/sentence`);
  evidence.push(hasContext ? "Provides context / reasoning" : "Limited context provided");
  if (words < 20) evidence.push("Very short — insufficient to support its claims");

  return {
    key: "useability",
    label: "Useability",
    score,
    verdict: verdictFor(score),
    summary: hasContext
      ? "Content is locatable, readable, and contextualised enough to be acted on."
      : "Lacks the surrounding context needed to be safely used or re-used.",
    evidence,
    guidance:
      "A useable record can be found, retrieved, presented and interpreted in its proper context.",
  };
}

// ---------- Flag detection ----------

function detectFlags(text: string): Flag[] {
  const flags: Flag[] = [];

  const loaded = countMatches(text, LOADED_WORDS);
  if (loaded.count) {
    const hit = loaded.hits[0].split(" ")[0];
    flags.push({
      kind: "loaded_language",
      severity: loaded.count > 3 ? "high" : "med",
      excerpt: pickExcerpt(text, hit),
      note: "Emotionally loaded vocabulary can bias the reader before evidence is weighed.",
    });
  }

  const abs = countMatches(text, ABSOLUTES);
  if (abs.count >= 2) {
    flags.push({
      kind: "manipulation",
      severity: "med",
      excerpt: pickExcerpt(text, abs.hits[0].split(" ")[0]),
      note: "Absolute claims ('always', 'never', '100%') are rarely accurate and often signal persuasion over precision.",
    });
  }

  const hedge = countMatches(text, HEDGE_WORDS);
  if (hedge.count) {
    flags.push({
      kind: "uncited_claim",
      severity: "med",
      excerpt: pickExcerpt(text, hedge.hits[0].split(" ")[0]),
      note: "Vague attribution ('some say', 'experts agree') hides the actual source and prevents verification.",
    });
  }

  const citations = countRegex(text, CITATION_PATTERNS);
  if (citations === 0 && text.split(/\s+/).length > 60) {
    flags.push({
      kind: "uncited_claim",
      severity: "high",
      excerpt: text.slice(0, 140) + (text.length > 140 ? "…" : ""),
      note: "Substantive claims made without any traceable source.",
    });
  }

  const onePerspective = !PERSPECTIVE_MARKERS.some((p) =>
    text.toLowerCase().includes(p)
  );
  if (onePerspective && text.split(/\s+/).length > 80) {
    flags.push({
      kind: "bias",
      severity: "med",
      excerpt: text.slice(0, 140) + (text.length > 140 ? "…" : ""),
      note: "Only one viewpoint is presented — opposing or contextualising perspectives are absent.",
    });
  }

  if (/\bas an ai\b|\bI cannot\b|\bdelve into\b/i.test(text)) {
    flags.push({
      kind: "misinformation",
      severity: "low",
      excerpt: pickExcerpt(text, "AI"),
      note: "Stylistic markers suggest this content was machine-generated. Treat as a paraphrase, not a primary source.",
    });
  }

  return flags;
}

// ---------- Public entrypoint ----------

export function analyzeHeuristic(
  text: string,
  meta: { id: string; createdAt: string; contentHash: string; source: string }
): AnalysisResult {
  const principles: PrincipleFinding[] = [
    scoreProvenance(text),
    scoreAuthenticity(text),
    scoreReliability(text),
    scoreIntegrity(text),
    scoreUseability(text),
  ];

  const flags = detectFlags(text);

  const overall = Math.round(
    principles.reduce((acc, p) => acc + p.score, 0) / principles.length
  );

  const verdict: AnalysisResult["verdict"] =
    overall >= 70 ? "trustworthy" : overall >= 45 ? "use_with_care" : "high_risk";

  const headline =
    verdict === "trustworthy"
      ? "Content holds up against records management criteria with only minor caveats."
      : verdict === "use_with_care"
      ? "Mixed signals — usable as a lead, but verify before relying on it."
      : "Significant integrity gaps detected. Treat with caution and seek primary sources.";

  const recommendations: string[] = [];
  const weakest = [...principles].sort((a, b) => a.score - b.score)[0];
  recommendations.push(
    `Strengthen the weakest dimension first: ${weakest.label} (${weakest.score}/100) — ${weakest.guidance}`
  );
  if (flags.some((f) => f.kind === "uncited_claim"))
    recommendations.push("Ask the author (or AI) for a primary source for every key claim.");
  if (flags.some((f) => f.kind === "loaded_language"))
    recommendations.push("Re-read with the emotive words removed — does the argument still stand?");
  if (flags.some((f) => f.kind === "bias"))
    recommendations.push("Seek out an opposing perspective before forming a view.");
  if (recommendations.length < 3)
    recommendations.push("Log this analysis as a record so future decisions can audit how it was assessed.");

  const imGlossary: AnalysisResult["imGlossary"] = [
    { term: "Provenance", definition: "The origin and chain of custody of a record — who created it, when, and how it reached you." },
    { term: "Authenticity", definition: "A record is what it purports to be: same author, same date, same content." },
    { term: "Reliability", definition: "The record accurately represents the transaction or facts it describes." },
    { term: "Integrity", definition: "The record is complete and unaltered since its creation." },
    { term: "Useability", definition: "The record can be located, retrieved, presented and understood in context." },
  ];

  return {
    ...meta,
    mode: "demo",
    overallScore: overall,
    verdict,
    headline,
    principles,
    flags,
    recommendations,
    imGlossary,
  };
}
