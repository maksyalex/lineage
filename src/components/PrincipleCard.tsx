import type { PrincipleFinding } from "@/lib/types";

const VERDICT_STYLE = {
  good: { text: "text-signal-good", ring: "ring-signal-good/40", bg: "bg-signal-good/10", dot: "bg-signal-good" },
  warn: { text: "text-signal-warn", ring: "ring-signal-warn/40", bg: "bg-signal-warn/10", dot: "bg-signal-warn" },
  bad:  { text: "text-signal-bad",  ring: "ring-signal-bad/40",  bg: "bg-signal-bad/10",  dot: "bg-signal-bad" },
};

export default function PrincipleCard({ p }: { p: PrincipleFinding }) {
  const v = VERDICT_STYLE[p.verdict];
  return (
    <article className={`rounded-xl p-5 bg-ink-900/70 ring-1 ${v.ring} glow-border`}>
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-xl text-gold-100">{p.label}</h3>
        <div className={`text-2xl font-mono ${v.text}`}>{p.score}<span className="text-sm text-ink-400">/100</span></div>
      </div>

      <div className="mt-3 h-1.5 bg-ink-800 rounded-full overflow-hidden">
        <div
          className={`h-full ${v.bg.replace("/10", "/80")}`}
          style={{ width: `${Math.max(4, p.score)}%` }}
        />
      </div>

      <p className="mt-3 text-gold-100/85 text-sm leading-relaxed">{p.summary}</p>

      {p.evidence.length > 0 && (
        <ul className="mt-3 space-y-1">
          {p.evidence.slice(0, 4).map((e, i) => (
            <li key={i} className="flex gap-2 text-xs text-gold-100/65">
              <span className={`mt-1.5 h-1 w-1 rounded-full ${v.dot}`} />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      )}

      <details className="mt-3 group">
        <summary className="cursor-pointer text-xs text-gold-400 hover:text-gold-300 list-none flex items-center gap-1">
          <span className="group-open:rotate-90 transition-transform">›</span>
          What this principle means
        </summary>
        <p className="mt-2 text-xs text-gold-100/55 italic leading-relaxed">{p.guidance}</p>
      </details>
    </article>
  );
}
