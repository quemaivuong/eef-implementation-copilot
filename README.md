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
  `sessions`, `checklist_items` (backs both action plan and risk register),
  a `checklist_verification_log` audit table, and `community_reflections` (the
  anonymised peer reflections the Sustain "rise-above" draws on).

## The flow

1. **Evidence corpus** — framework-accurate chunks across six sources,
   source-labelled and embedded. Several chunks explicitly name an
   implementation risk so the audit can cite verified mitigations:
   - **A — Haßler et al. (2025), EdTech Evidence Review (DfE).** Nine mechanism
     clusters (grounding technology in pedagogical processes; in inclusion and
     accessibility; applying diverse media; creating dynamic feedback; adaptive
     teaching; planning for implementation; reflective/personalised
     environments; game-based learning; collaborative learning), 15 building
     blocks across student/teacher/whole-school levels. *Diverse media* and
     *aligning technology with sound pedagogy* show the strongest association
     with attainment. Published under the **Open Government Licence v3.0**, so
     its content may be adapted and used commercially with acknowledgement.
   - **B — DfE, "Generative AI: product safety expectations."** Filtering,
     monitoring, security, privacy, IP, design & testing, governance (OGL v3.0).
   - **C — EDSAFE SAFE Benchmarks.** Safety, Accountability, Fairness, Efficacy.
   - **D — EEF, "A School's Guide to Implementation" (2024).** Three
     recommendations — **Engage, Unite, Reflect** — with the Explore→Prepare→
     Deliver→Sustain cycle sitting *within* one overarching recommendation as a
     structured-but-flexible process, not a rigid linear checklist.
   - **E — Triadic Trust Framework** (author's own): technological, relational,
     and epistemic trust (developed across Vietnam/Azerbaijan contexts).
   - **F — EEF Teaching & Learning Toolkit.**
2. **Explore (diagnostic)** — the leader enters structured school context (phase,
   subject, cohort, intended outcome, and what they're considering). The LLM
   scores it 0–3 against the three **Triadic Trust** constructs (technological,
   relational, epistemic) plus a fourth **EEF implementation-readiness**
   dimension (procedural — from Source D, not part of the Triadic Trust triad)
   **and** three risks (cognitive offloading, data privacy, digital divide), and
   asks two follow-up questions specific to the context. A cheap coherence gate
   rejects gibberish first.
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
   from other schools — drawn from a curated, anonymised `community_reflections`
   set (seeded from `db/community_data.js`, spanning the four constructs and
   three risks) plus any real prior sessions — are retrieved and synthesised into
   one "rise-above" shared insight (a Knowledge Building move). Contributors are
   shown by role and school type, never by name.

## Constraints honoured

- No pupil-level data anywhere — cohort / need-pattern language only.
- No product names ever generated or suggested — enforced in every prompt
  **and** by a post-generation guardrail (`backend/src/services/guardrail.js`):
  any generated claim naming a product/vendor fails verification exactly like a
  failed entailment (regenerate once, then hardcoded safe default), so nothing
  naming a product reaches the user.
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

## Tests

Fast, dependency-free unit tests (Node's built-in runner) cover the pure logic —
the coherence gate, the product-name guardrail, the dev embedding vectoriser,
and the loose-JSON parser:

```bash
cd backend
npm test
```

## Deploy to Vercel

The repo ships a `vercel.json` so a single Vercel project serves **both** the
static frontend and the API. It uses an explicit two-build setup:

- `@vercel/static-build` builds the Vite app (`frontend/package.json` →
  `frontend/dist`) and serves it as the site root.
- `@vercel/node` deploys `api/index.js`, a serverless function that wraps the
  **same** Express app used in local dev. The routes send `/api/*` to that
  function, serve real files from the filesystem, and fall everything else back
  to `index.html`.
- The root `package.json` supplies the dependencies that function bundles.

Steps:

1. Import the repo into Vercel. **Ensure Project → Settings → General → Root
   Directory is empty (the repo root)** — if it points at `frontend/`, Vercel
   won't read `vercel.json` and the API won't deploy.
2. In **Project → Settings → Environment Variables**, set `DATABASE_URL`,
   `LLM_PROVIDER`, and the matching key (`ANTHROPIC_API_KEY` or
   `GEMINI_API_KEY`; `GEMINI_MODEL` / `GEMINI_EMBED_MODEL` if using Gemini).
3. **Run migrate + seed against the production database once, from your
   machine** (serverless build steps shouldn't own schema/seed): point a local
   `backend/.env` at the prod `DATABASE_URL` and run `npm run migrate` then
   `npm run seed`.
4. Redeploy. Verify with `curl https://<your-app>/api/health`.

> The frontend calls the API with same-origin relative paths (`/api/...`), so no
> API base URL needs configuring in production.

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
| **Evidence chunk text** — framework-accurate adapted summaries (A–D verified from source; E from the author's summary) | `db/seed_data.js` | Expand with fuller verbatim passages where licensing permits (Source A is OGL v3.0) and reseed. |
| **Gemini provider** — written but primarily untested in dev | `backend/src/llm/geminiProvider.js` | Exercised under `LLM_PROVIDER=gemini` with a real key. |

## Notes

- Evidence chunk text is framework-accurate (adapted summaries of the actual
  Sources A–D structures; E from the author's own summary). To extend it,
  edit the `text` fields in `db/seed_data.js` and re-run `npm run seed`.
- **Attribution:** Sources A and B are Crown copyright under the
  [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/);
  acknowledgement strings are exported as `ATTRIBUTION` in `db/seed_data.js`.
- Verification failures are recorded in `checklist_verification_log` for audit.
