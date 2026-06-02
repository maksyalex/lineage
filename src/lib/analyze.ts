import { analyzeHeuristic } from "./heuristics";
import { analyzeWithClaude } from "./claude";
import type { AnalysisResult, AnalyzeRequest } from "./types";

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buf = await (globalThis.crypto as Crypto).subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function runAnalysis(req: AnalyzeRequest): Promise<AnalysisResult> {
  const contentHash = await sha256(req.content);
  const meta = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    contentHash,
    source: req.source?.trim() || "Pasted text",
  };

  if (req.mode === "live") {
    return analyzeWithClaude(req.content, meta);
  }
  return analyzeHeuristic(req.content, meta);
}
