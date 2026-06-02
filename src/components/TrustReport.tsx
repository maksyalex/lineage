"use client";

import type { AnalysisResult, Flag } from "@/lib/types";
import PrincipleCard from "./PrincipleCard";

const VERDICT_LABEL: Record<AnalysisResult["verdict"], string> = {
  trustworthy: "Trustworthy",
  use_with_care: "Use with care",
  high_risk: "High risk",
};

const VERDICT_COLOR: Record<AnalysisResult["verdict"], string> = {
  trustworthy: "text-signal-good",
  use_with_care: "text-signal-warn",
  high_risk: "text-signal-bad",
};

const FLAG_LABEL: Record<Flag["kind"], string> = {
  bias: "Bias",
  misinformation: "Misinformation",
  disinformation: "Disinformation",
  manipulation: "Manipulation",
  uncited_claim: "Uncited claim",
  loaded_language: "Loaded language",
  missing_context: "Missing context",
};

const SEV_COLOR = {
  low: "bg-gold-700/30 text-gold-200 border-gold-700/40",
  med: "bg-signal-warn/15 text-signal-warn border-signal-warn/30",
  high: "bg-signal-bad/15 text-signal-bad border-signal-bad/30",
};

function ScoreDial({ score, verdict }: { score: number; verdict: AnalysisResult["verdict"] }) {
  const circumference = 2 * Math.PI * 56;
  const dashOffset = circumference - (score / 100) * circumference;
  const color =
    verdict === "trustworthy" ? "#34d399" : verdict === "use_with_care" ? "#fbbf24" : "#f87171";
  return (
    <div className="relative w-40 h-40">
      <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
        <circle cx="70" cy="70" r="56" stroke="#26262d" strokeWidth="10" fill="none" />
        <circle
          cx="70" cy="70" r="56"
          stroke={color} strokeWidth="10" fill="none" strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-mono text-4xl text-gold-100">{score}</div>
        <div className={`text-xs uppercase tracking-widest ${VERDICT_COLOR[verdict]}`}>
          {VERDICT_LABEL[verdict]}
        </div>
      </div>
    </div>
  );
}

export default function TrustReport({ r }: { r: AnalysisResult }) {
  return (
    <section className="mt-8 space-y-6">
      {/* Headline card */}
      <div className="rounded-2xl bg-ink-900/70 ring-1 ring-gold-700/30 p-6 glow-border">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <ScoreDial score={r.overallScore} verdict={r.verdict} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-gold-400/80">
              <span>Information Integrity Report</span>
              <span className="text-ink-500">·</span>
              <span className="text-gold-300">
                {r.mode === "live" ? "Live AI analysis" : "Demo (heuristic)"}
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl text-gold-100">{r.headline}</h2>
            <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <Meta label="Record ID" value={r.id.slice(0, 8)} mono />
              <Meta label="SHA‑256" value={r.contentHash.slice(0, 12) + "…"} mono />
              <Meta label="Captured" value={new Date(r.createdAt).toLocaleString()} />
              <Meta label="Source" value={r.source} />
            </dl>
          </div>
        </div>
      </div>

      {/* Principles grid */}
      <div>
        <h3 className="font-display text-xl text-gold-200 mb-3">The five principles</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {r.principles.map((p) => (
            <PrincipleCard key={p.key} p={p} />
          ))}
        </div>
      </div>

      {/* Flags */}
      {r.flags.length > 0 && (
        <div>
          <h3 className="font-display text-xl text-gold-200 mb-3">
            Flags ({r.flags.length})
          </h3>
          <div className="space-y-3">
            {r.flags.map((f, i) => (
              <div
                key={i}
                className={`rounded-lg p-4 border ${SEV_COLOR[f.severity]} bg-ink-900/40`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {FLAG_LABEL[f.kind]}
                  </span>
                  <span className="text-[10px] uppercase opacity-60">{f.severity}</span>
                </div>
                <blockquote className="text-sm italic text-gold-100/80 border-l-2 border-current pl-3 my-2">
                  “{f.excerpt}”
                </blockquote>
                <p className="text-xs text-gold-100/70">{f.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {r.recommendations.length > 0 && (
        <div className="rounded-2xl bg-gold-700/10 ring-1 ring-gold-700/30 p-6">
          <h3 className="font-display text-xl text-gold-200 mb-3">What to do next</h3>
          <ol className="space-y-2 text-sm text-gold-100/85 list-decimal list-inside">
            {r.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Glossary */}
      {r.imGlossary.length > 0 && (
        <details className="rounded-xl bg-ink-900/50 ring-1 ring-ink-700 p-4">
          <summary className="cursor-pointer text-sm text-gold-300 hover:text-gold-200">
            Records management glossary
          </summary>
          <dl className="mt-3 grid sm:grid-cols-2 gap-3 text-xs">
            {r.imGlossary.map((g) => (
              <div key={g.term}>
                <dt className="text-gold-300 font-semibold">{g.term}</dt>
                <dd className="text-gold-100/70 mt-0.5">{g.definition}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}

function Meta({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-widest text-ink-400">{label}</dt>
      <dd className={`mt-0.5 text-gold-200 ${mono ? "font-mono" : ""} truncate`}>{value}</dd>
    </div>
  );
}
