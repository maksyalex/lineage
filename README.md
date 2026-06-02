# Lineage

> Records management know‑how, built into AI.
> Built for the **RIMPA Global Hackathon 2026**.

**The challenge.** *How might we build information management know‑how into AI so that users can better recognise and manage bias, misinformation, and disinformation?*

**The answer.** Don't teach AI to *guess* what's true — teach it to apply the same evidence discipline that records managers already use. Lineage takes the five characteristics of a trustworthy record from **ISO 15489** (Provenance, Authenticity, Reliability, Integrity, Useability) and uses them as a lens over any piece of content: an AI answer, a news article, a social post, a policy paragraph. It returns an auditable *Information Integrity Report* and logs the analysis itself as a digital record.

---

## Demo flow (60 seconds)

1. Open the app.
2. Click **"Loaded AI summary"** under *Try a sample*.
3. Hit **Run integrity check**.
4. See the trust dial, the five principle cards, the bias / loaded‑language / uncited‑claim flags, and the recommendations.
5. Try **"Well‑sourced news excerpt"** for contrast — score jumps, flags disappear.
6. Notice the **records ledger** on the right: every analysis is itself a record with ID, SHA‑256 hash, timestamp and source.

## Why this wins

| Most "AI fact‑checkers" do this | Lineage does this |
|---|---|
| Black‑box "true / false" verdict | Five named principles, each scored, each with evidence |
| No discipline behind the judgement | Grounded in ISO 15489, the international standard records managers already use |
| Disposable answer | Every analysis is itself a record — auditable, hashable, replayable |
| Either pure heuristic or pure LLM | Toggle: instant demo mode, or live Claude analysis with the same IM lens |

## Tech

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind**
- **Anthropic Claude** (live mode) with a system prompt built around ISO 15489
- **Rule‑based heuristics** (demo mode) — runs offline, no key required
- **SHA‑256 content hashing** for record integrity
- **localStorage ledger** for the records lifecycle demo
- One serverless API route (`/api/analyze`) — deploys to **Vercel** in a single click

## Local dev

```bash
npm install
cp .env.example .env.local   # optional — only needed for "Live AI" mode
npm run dev
```

App runs at http://localhost:3000.

## Deploy to Vercel (60 seconds)

1. Push this folder to a GitHub repo (e.g. `lineage`).
2. Go to https://vercel.com/new and import the repo. Accept the defaults — Vercel auto‑detects Next.js.
3. (Optional) Under **Environment Variables**, add `ANTHROPIC_API_KEY` to enable Live AI mode. Without it, the app still works in demo mode.
4. Click **Deploy**. You'll get a public URL like `lineage-xxx.vercel.app` in ~40 seconds.

That's it. No build config needed.

## File map

```
src/
  app/
    layout.tsx              · root layout, theme, metadata
    page.tsx                · single‑page MVP
    globals.css             · Tailwind + a few custom keyframes
    api/analyze/route.ts    · POST /api/analyze — runs the analysis
  components/
    Hero.tsx                · landing band with the five principles
    Analyzer.tsx            · paste box, mode toggle, sample buttons
    TrustReport.tsx         · score dial, principle grid, flags, recommendations
    PrincipleCard.tsx       · single principle card
    RecordsLedger.tsx       · client‑side records lifecycle demo
  lib/
    types.ts                · shared TypeScript types
    heuristics.ts           · rule‑based analyser (demo mode)
    claude.ts               · Claude‑powered analyser (live mode)
    analyze.ts              · entrypoint — hashes content, dispatches by mode
```

## What's intentionally out of scope for the MVP

- Multi‑user accounts and a server‑side records database (ledger is local for now).
- Image / audio / video content (text only).
- Browser extension for in‑situ analysis on news sites and chatbots — natural next step.
- Cryptographic signing of the ledger so records can be exported to an immutable store (e.g. an OAIS‑compliant archive).

## Credit

Built end‑to‑end for the RIMPA Global Hackathon. The IM principles in this product are paraphrased from ISO 15489‑1:2016 *Information and documentation — Records management*.
