# EdTech Implementation Co-Pilot (EEF MVP)

A local-first prototype of an **AI implementation co-pilot for school leaders** —
a department head or headteacher weighing whether and how to adopt an AI
approach. It guides them through the EEF School Implementation Process
(**Explore → Prepare → Deliver → Sustain**), producing a grounded
**Implementation Audit**: a diagnostic, an evidence-cited action plan, and a
risk register.

Two design commitments make it credible to evaluators:

- **It never recommends a product.** It audits the implementation *decision* and
  the *mechanisms* behind it, and builds the leader's own judgement — it never
  endorses a purchase or names a tool.
- **Every evidence claim is grounded and verified.** Claims are retrieved from a
  source-labelled evidence base, and each is checked by an entailment step before
  it is shown. Nothing unverified reaches the user; nothing is silently dropped.

> Prototype status: this MVP deliberately uses placeholders in a few spots that a
> production build would replace with dedicated components. Each is flagged in
> code — see **What's prototype vs spec'd** below.

## Architecture

```
eef-implementation-copilot/
├── backend/     Node.js + Express API; LLM abstracted behind a provider interface
├── frontend/    React + Vite single-page app (accessible, no auth)
└── db/          Postgres + pgvector migrations and evidence seed data
```

- **LLM provider abstraction** (`backend/src/llm/`) — business logic only ever
  calls `getProvider().chat()` / `.embed()`. A single env var, `LLM_PROVIDER`,
  swaps **Gemini** (production target) for **Claude** (local dev). No vendor is
  hardcoded into the phase logic.
- **Database** — Supabase (Postgres) with `pgvector`. Tables: `evidence_chunks`,
  `sessions`, `checklist_items` (backs both action plan and risk register), plus
  a `checklist_verification_log` audit table.

## The flow

1. **Evidence corpus** — placeholder chunks across six sources (A–F: Haßler
   review, DfE product-safety expectations, EDSAFE SAFE, EEF Implementation
   Guidance, a Triadic Trust Framework, and the EEF Teaching & Learning Toolkit),
   source-labelled and embedded. Several chunks explicitly name an implementation
   risk so the audit can cite verified mitigations.
2. **Explore (diagnostic)** — the leader enters structured school context (phase,
   subject, cohort, intended outcome, and what they're considering). The LLM
   scores it 0–3 against four trust constructs (technological, relational,
   epistemic, procedural) **and** three risks (cognitive offloading, data
   privacy, digital divide), and asks two follow-up questions specific to the
   context. A cheap coherence gate rejects gibberish first.
3. **Prepare (Implementation Audit)** — pgvector cosine search retrieves relevant
   chunks; the LLM writes **4 action steps from only those chunks**, each citing
   its `source_label`, ordered by dominant construct. It then produces a **risk
   register**: for each flagged risk, a mitigation grounded in risk-specific
   evidence. Every item passes an **entailment check**; on failure it's
   regenerated once, then falls back to a hardcoded safe default — never shown
   unverified, never dropped. Failures are logged.
4. **Deliver** — a low-workload first-trial design a leader can run before
   committing (highlighted when the procedural construct dominates).
5. **Sustain** — a leader shares a short reflection; the 2–3 most similar entries
   from other schools are retrieved and synthesised into one "rise-above" shared
   insight (a Knowledge Building move).

## Constraints honoured

- No pupil-level data anywhere — cohort / need-pattern language only.
- No product names ever generated or suggested (enforced in every prompt).
- No registration/auth/login — fully open on load.
- Accessible markup: real `<label>`s, keyboard-operable controls, visible focus.
- Every LLM-generated evidence claim is traceable to a `source_label`.

## Prerequisites

- Node.js 20+
- A Postgres database with `pgvector` — easiest is a free
  [Supabase](https://supabase.com) project.
- An API key for **either** Anthropic (dev) **or** Google Gemini (prod).

## Run it (exact steps)

### 1. Configure environment

```bash
cp .env.example backend/.env
# Edit backend/.env: set DATABASE_URL and ANTHROPIC_API_KEY (keep LLM_PROVIDER=claude).
```

### 2. Backend: install, migrate, seed, run

```bash
cd backend
npm install
npm run migrate      # applies db/migrations/*.sql (extension + tables + audit columns)
npm run seed         # loads the placeholder evidence corpus and embeds it
npm run dev          # API on http://localhost:3001
```

### 3. Frontend: install and run (separate terminal)

```bash
cd frontend
npm install
npm run dev          # app on http://localhost:5173 (proxies /api to :3001)
```

Open **http://localhost:5173** and walk through Explore → Prepare → Deliver →
Sustain.

### Quick API check

```bash
curl http://localhost:3001/api/health
# {"ok":true,"provider":"claude"}
```

## Switching to Gemini (production target)

In `backend/.env` set `LLM_PROVIDER=gemini` and `GEMINI_API_KEY=...`, then
re-run `npm run seed` (so the corpus is embedded with the Gemini model) and
restart. No business-logic changes required — that's the point of the provider
interface.

## What's prototype vs spec'd for the real build

Each placeholder is flagged in code with a comment:

| Placeholder | File | Production replacement |
|---|---|---|
| **Coherence gate** — heuristic on length/repetition | `backend/src/services/coherence.js` | Reuse the trust-construct classifier's confidence score (no separate model). |
| **Dev embeddings** — deterministic hashing vectoriser (lexical similarity only) | `backend/src/llm/localEmbedding.js` | Real embedding model — the Gemini provider's `embed()` (`text-embedding-004`). |
| **Entailment verification** — a second LLM yes/no call | `backend/src/services/prepare.js` | A fine-tuned DeBERTa NLI model, for auditability and cost. |
| **Evidence chunk text** — `[PLACEHOLDER]` strings | `db/seed_data.js` | Real text for sources A–F (supply and reseed). |
| **Gemini provider** — written but primarily untested in dev | `backend/src/llm/geminiProvider.js` | Exercised under `LLM_PROVIDER=gemini` with a real key. |

## Notes

- Evidence chunk text is placeholder — replace the `text` fields in
  `db/seed_data.js` with the real source text and re-run `npm run seed`.
- Verification failures are recorded in `checklist_verification_log` for audit.
