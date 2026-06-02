"use client";

import { useEffect, useState } from "react";

const ROTATING = [
  "AI-generated articles",
  "viral social posts",
  "policy briefings",
  "news headlines",
  "research summaries",
  "chatbot answers",
];

export default function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="relative overflow-hidden bg-radial-gold border-b border-gold-700/30">
      <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(184,147,47,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(184,147,47,.6)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-20">
        <div className="flex items-center gap-3 text-gold-300/90 text-sm tracking-[0.25em] uppercase">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-gold-400">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 12h20M12 2c2.5 2.7 4 6.3 4 10s-1.5 7.3-4 10c-2.5-2.7-4-6.3-4-10s1.5-7.3 4-10z" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          Lineage · Information Integrity for the AI Age
        </div>

        <h1 className="mt-6 font-display text-4xl sm:text-6xl leading-[1.05] text-gold-100">
          Records management <span className="text-gold-400">know‑how</span>,
          <br /> built into AI.
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-gold-100/80">
          Paste{" "}
          <span className="text-gold-300 cursor">{ROTATING[i]}</span>
          <br className="hidden sm:block" />
          and get an auditable trust report grounded in ISO&nbsp;15489 —
          the international standard for trustworthy records.
        </p>

        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <a
            href="#analyser"
            className="rounded-full bg-gold-400 text-ink-950 font-semibold px-5 py-2.5 hover:bg-gold-300 transition"
          >
            Try the analyser →
          </a>
          <a
            href="#how"
            className="rounded-full border border-gold-700/50 text-gold-200 px-5 py-2.5 hover:border-gold-400 hover:text-gold-100 transition"
          >
            How it works
          </a>
        </div>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
          {[
            ["Provenance", "Where did this come from?"],
            ["Authenticity", "Is it what it claims to be?"],
            ["Reliability", "Does it represent facts accurately?"],
            ["Integrity", "Has it been altered?"],
            ["Useability", "Can it be used in context?"],
          ].map(([t, d]) => (
            <div
              key={t}
              className="glow-border rounded-lg px-3 py-3 bg-ink-900/60 backdrop-blur-sm"
            >
              <div className="font-display text-gold-300 text-base">{t}</div>
              <div className="text-gold-100/60 mt-1 leading-snug">{d}</div>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
