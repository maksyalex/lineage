import Anthropic from "@anthropic-ai/sdk";
import type { AnalysisResult } from "./types";
import { analyzeHeuristic } from "./heuristics";

const SYSTEM_PROMPT = `You are Lineage, an information-integrity analyst trained in records management (ISO 15489) and information science.

You evaluate a piece of content against the five characteristics of a trustworthy record:
1. Provenance — who created it, when, where it came from, chain of custody.
2. Authenticity — is it what it claims to be? Author, date, publisher verifiable?
3. Reliability — does it represent facts accurately and completely?
4. Integrity — is it complete and unaltered?
5. Useability — can it be located, retrieved, understood in context?

You also flag bias, misinformation, disinformation, manipulative framing, uncited claims, loaded language, and missing context.

Return ONLY valid JSON matching the schema. Be terse and evidence-based. Never invent quotes — only excerpt verbatim from the input.`;

const SCHEMA_HINT = `{
  "overallScore": number 0-100,
  "verdict": "trustworthy" | "use_with_care" | "high_risk",
  "headline": "one-sentence executive summary",
  "principles": [
    {
      "key": "provenance"|"authenticity"|"reliability"|"integrity"|"useability",
      "label": "Provenance|Authenticity|Reliability|Integrity|Useability",
      "score": 0-100,
      "verdict": "good"|"warn"|"bad",
      "summary": "one line",
      "evidence": ["short bullets pulled from the text"],
      "guidance": "what to do"
    }
  ],
  "flags": [
    {
      "kind": "bias"|"misinformation"|"disinformation"|"manipulation"|"uncited_claim"|"loaded_language"|"missing_context",
      "severity": "low"|"med"|"high",
      "excerpt": "verbatim quote from input",
      "note": "why flagged"
    }
  ],
  "recommendations": ["actionable next steps"],
  "imGlossary": [{ "term": "...", "definition": "..." }]
}`;

export async function analyzeWithClaude(
  text: string,
  meta: { id: string; createdAt: string; contentHash: string; source: string }
): Promise<AnalysisResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    // Graceful fallback so the UI keeps working without keys.
    const fallback = analyzeHeuristic(text, meta);
    return { ...fallback, mode: "demo" };
  }

  const client = new Anthropic({ apiKey });

  const userMsg = `Analyse the following content. Return ONLY JSON matching this schema:\n\n${SCHEMA_HINT}\n\n---CONTENT START---\n${text}\n---CONTENT END---`;

  try {
    const resp = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMsg }],
    });

    const block = resp.content.find((b) => b.type === "text");
    const raw = block && block.type === "text" ? block.text : "";
    const jsonStart = raw.indexOf("{");
    const jsonEnd = raw.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) throw new Error("No JSON in response");
    const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1));

    return {
      ...meta,
      mode: "live",
      overallScore: Math.round(parsed.overallScore ?? 0),
      verdict: parsed.verdict ?? "use_with_care",
      headline: parsed.headline ?? "",
      principles: parsed.principles ?? [],
      flags: parsed.flags ?? [],
      recommendations: parsed.recommendations ?? [],
      imGlossary: parsed.imGlossary ?? [],
    };
  } catch (err) {
    console.error("Claude analysis failed, falling back to heuristic:", err);
    const fallback = analyzeHeuristic(text, meta);
    return { ...fallback, mode: "demo" };
  }
}
