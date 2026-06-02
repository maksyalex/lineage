"use client";

import { useEffect, useState } from "react";
import type { AnalysisResult } from "@/lib/types";

const STORAGE_KEY = "lineage.records.v1";

export interface LedgerEntry {
  id: string;
  createdAt: string;
  contentHash: string;
  source: string;
  mode: "demo" | "live";
  overallScore: number;
  verdict: AnalysisResult["verdict"];
  headline: string;
  flagsCount: number;
}

export function readLedger(): LedgerEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LedgerEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendLedger(r: AnalysisResult) {
  if (typeof window === "undefined") return;
  const entry: LedgerEntry = {
    id: r.id,
    createdAt: r.createdAt,
    contentHash: r.contentHash,
    source: r.source,
    mode: r.mode,
    overallScore: r.overallScore,
    verdict: r.verdict,
    headline: r.headline,
    flagsCount: r.flags.length,
  };
  const existing = readLedger();
  const next = [entry, ...existing].slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("lineage:ledger-update"));
}

export default function RecordsLedger() {
  const [entries, setEntries] = useState<LedgerEntry[]>([]);

  useEffect(() => {
    const refresh = () => setEntries(readLedger());
    refresh();
    window.addEventListener("lineage:ledger-update", refresh);
    return () => window.removeEventListener("lineage:ledger-update", refresh);
  }, []);

  if (entries.length === 0) {
    return (
      <aside className="rounded-xl bg-ink-900/50 ring-1 ring-ink-700 p-5">
        <h3 className="font-display text-gold-200">Records ledger</h3>
        <p className="mt-2 text-xs text-gold-100/60 leading-relaxed">
          Every analysis you run is logged here as a record — with timestamp, SHA‑256 hash and source —
          so future decisions can audit how a piece of content was assessed.
        </p>
        <p className="mt-3 text-[10px] uppercase tracking-widest text-ink-400">
          No records yet
        </p>
      </aside>
    );
  }

  return (
    <aside className="rounded-xl bg-ink-900/50 ring-1 ring-ink-700 p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-gold-200">Records ledger</h3>
        <button
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            setEntries([]);
          }}
          className="text-[10px] uppercase tracking-widest text-ink-400 hover:text-gold-300"
        >
          Clear
        </button>
      </div>
      <ul className="mt-3 space-y-2 max-h-[480px] overflow-y-auto pr-1">
        {entries.map((e) => (
          <li
            key={e.id}
            className="rounded-lg bg-ink-800/60 border border-ink-700 px-3 py-2 text-xs"
          >
            <div className="flex justify-between items-center">
              <span className="font-mono text-gold-300">{e.id.slice(0, 8)}</span>
              <span
                className={
                  e.verdict === "trustworthy"
                    ? "text-signal-good"
                    : e.verdict === "use_with_care"
                    ? "text-signal-warn"
                    : "text-signal-bad"
                }
              >
                {e.overallScore}
              </span>
            </div>
            <div className="mt-0.5 text-gold-100/70 truncate">{e.source}</div>
            <div className="mt-1 flex justify-between text-[10px] text-ink-400">
              <span>{new Date(e.createdAt).toLocaleString()}</span>
              <span>{e.flagsCount} flag{e.flagsCount === 1 ? "" : "s"} · {e.mode}</span>
            </div>
            <div className="mt-1 font-mono text-[10px] text-ink-500 truncate">
              {e.contentHash.slice(0, 24)}…
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
