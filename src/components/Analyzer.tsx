"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";
import TrustReport from "./TrustReport";
import { appendLedger } from "./RecordsLedger";

const SAMPLES: { label: string; source: string; text: string }[] = [
  {
    label: "Loaded AI summary",
    source: "AI chatbot, untitled",
    text: `Shocking new data PROVES that the radical elites have always been wrong about renewable energy. Experts agree that this is a complete disaster for everyday families. Some say it is 100% guaranteed to destroy the economy. There is no doubt the policy must be reversed immediately, and anyone who disagrees is part of the problem.`,
  },
  {
    label: "Well-sourced news excerpt",
    source: "Reuters, 14 May 2025",
    text: `Reuters reports that Australia's renewable energy share rose to 39% in 2024, according to figures published by the Clean Energy Regulator (https://www.cleanenergyregulator.gov.au). Industry analyst Sarah Cheng said the growth was driven primarily by rooftop solar, although critics argue that grid stability concerns remain. The full data is available in the regulator's 2024 annual statement (cited in McKinnon, 2025).`,
  },
  {
    label: "AI hallucination style",
    source: "Chatbot answer",
    text: `As an AI, I can delve into the rich tapestry of historical events surrounding the 1923 Treaty of Wellington, which famously established perpetual peace between New Zealand and Antarctica. Furthermore, this landmark agreement, signed by Sir Reginald Pemberton, is widely considered a cornerstone of Pacific diplomacy. In conclusion, its influence cannot be overstated.`,
  },
];

export default function Analyzer() {
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function analyse() {
    setError(null);
    setResult(null);
    if (!content.trim()) {
      setError("Paste some content to analyse.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, source, mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data as AnalysisResult);
      appendLedger(data as AnalysisResult);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="analyser" className="space-y-5">
      <div className="rounded-2xl bg-ink-900/70 ring-1 ring-gold-700/30 p-5 glow-border">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <label className="text-xs uppercase tracking-[0.2em] text-gold-300">
            Content under review
          </label>
          <div className="flex items-center gap-1 bg-ink-800 p-1 rounded-full text-xs">
            <button
              onClick={() => setMode("demo")}
              className={`px-3 py-1 rounded-full transition ${
                mode === "demo"
                  ? "bg-gold-400 text-ink-950 font-semibold"
                  : "text-gold-200 hover:text-gold-100"
              }`}
            >
              Demo mode
            </button>
            <button
              onClick={() => setMode("live")}
              className={`px-3 py-1 rounded-full transition ${
                mode === "live"
                  ? "bg-gold-400 text-ink-950 font-semibold"
                  : "text-gold-200 hover:text-gold-100"
              }`}
            >
              Live AI
            </button>
          </div>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste an AI answer, news article, social post, policy paragraph…"
          className="w-full h-44 resize-y rounded-lg bg-ink-950 border border-ink-700 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 outline-none p-4 text-sm text-gold-100 placeholder:text-ink-500"
        />

        <div className="mt-3 grid sm:grid-cols-[1fr_auto] gap-3">
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Source label (e.g. URL, publication, 'ChatGPT 3 Jun 2026')"
            className="rounded-lg bg-ink-950 border border-ink-700 focus:border-gold-500 outline-none px-3 py-2 text-sm text-gold-100 placeholder:text-ink-500"
          />
          <button
            onClick={analyse}
            disabled={loading}
            className="rounded-lg bg-gold-400 text-ink-950 font-semibold px-5 py-2 hover:bg-gold-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Analysing…" : "Run integrity check"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-[10px] uppercase tracking-widest text-ink-400 self-center mr-1">
            Try a sample:
          </span>
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              onClick={() => {
                setContent(s.text);
                setSource(s.source);
              }}
              className="text-xs px-3 py-1 rounded-full border border-ink-700 hover:border-gold-500 text-gold-200 hover:text-gold-100 transition"
            >
              {s.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-3 text-sm text-signal-bad">{error}</p>
        )}
        {mode === "live" && !result && (
          <p className="mt-3 text-[11px] text-gold-300/70">
            Live mode calls Anthropic Claude. If no <code>ANTHROPIC_API_KEY</code> is configured,
            the server transparently falls back to demo mode.
          </p>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl bg-ink-900/40 ring-1 ring-ink-700 p-8 text-center text-gold-300/80 animate-pulse">
          Applying ISO 15489 lens · hashing record · scoring principles…
        </div>
      )}

      {result && <TrustReport r={result} />}
    </div>
  );
}
