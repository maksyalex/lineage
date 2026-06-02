import Hero from "@/components/Hero";
import Analyzer from "@/components/Analyzer";
import RecordsLedger from "@/components/RecordsLedger";

export default function Page() {
  return (
    <main className="relative z-10">
      <Hero />

      <section className="max-w-6xl mx-auto px-6 py-12 grid lg:grid-cols-[1fr_320px] gap-8">
        <div>
          <Analyzer />
        </div>
        <div className="space-y-6">
          <RecordsLedger />
          <div id="how" className="rounded-xl bg-ink-900/40 ring-1 ring-ink-700 p-5 text-xs text-gold-100/75 leading-relaxed">
            <h3 className="font-display text-gold-200 text-base mb-2">How it works</h3>
            <p className="mb-2">
              Lineage applies the five characteristics of a trustworthy record from
              <span className="text-gold-300"> ISO 15489</span> — the international standard for
              records management — as a lens over any content.
            </p>
            <p className="mb-2">
              Each analysis is itself stored as a digital record: a unique ID, a SHA‑256 hash of
              the source text, the time of capture, the source label, and the mode used.
              That's the same lifecycle discipline professional archivists apply to evidence.
            </p>
            <p>
              Demo mode runs locally with rule‑based heuristics so the experience is instant.
              Live AI mode calls Claude with the same ISO 15489 system prompt for richer
              evidence extraction.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="font-display text-2xl text-gold-200 mb-4">
          The hackathon question, answered.
        </h2>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-gold-100/80 leading-relaxed">
          <div className="rounded-xl bg-ink-900/40 ring-1 ring-ink-700 p-5">
            <h3 className="font-display text-gold-300 mb-2">The question</h3>
            <p className="italic">
              "How might we build information management know‑how into AI so that users can
              better recognise and manage bias, misinformation, and disinformation?"
            </p>
          </div>
          <div className="rounded-xl bg-ink-900/40 ring-1 ring-ink-700 p-5">
            <h3 className="font-display text-gold-300 mb-2">Our answer</h3>
            <p>
              Don't teach AI to <em>guess</em> what's true — teach it to apply the same
              <span className="text-gold-300"> evidence discipline that records managers
              already use</span>. Provenance. Authenticity. Reliability. Integrity. Useability.
              Surface those judgements to the user, log them as records, and you turn a black
              box into an auditable trail.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-gold-700/20 mt-8 py-8 text-center text-xs text-ink-400">
        Lineage · Built for the RIMPA Global Hackathon · {new Date().getFullYear()}
      </footer>
    </main>
  );
}
