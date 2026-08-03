-- EEF Implementation Co-Pilot — schema.
-- Applied by `npm run migrate`. Safe to run repeatedly (IF NOT EXISTS throughout).
--
-- Vector dimension is 768 to match:
--   * Gemini text-embedding-004 (production embeddings), and
--   * the dev hashing vectoriser in backend/src/llm/localEmbedding.js.
-- Keep this in sync with EMBED_DIM in .env.

create extension if not exists vector;
create extension if not exists pgcrypto;   -- gen_random_uuid()

-- ── Evidence corpus ─────────────────────────────────────────────────────────
-- Source-labelled chunks (A–F). risk_tag is set only on chunks that speak to a
-- specific implementation risk, so the risk register can retrieve risk-specific
-- evidence rather than generic passages.
create table if not exists evidence_chunks (
  id           serial primary key,
  source_label text        not null,          -- 'A' … 'F'
  source_name  text        not null,          -- human-readable source name
  text         text        not null,          -- chunk text (placeholder in dev)
  risk_tag     text,                           -- 'cognitive_offloading' | 'data_privacy' | 'digital_divide' | NULL
  embedding    vector(768)
);

create index if not exists evidence_chunks_risk_tag_idx on evidence_chunks (risk_tag);

-- ── Sessions ────────────────────────────────────────────────────────────────
-- One row per leader walking the Explore→Prepare→Deliver→Sustain flow.
-- context   = the structured Explore input.
-- diagnostic = construct/risk scores + follow-up questions from Explore.
-- reflection = the Sustain free-text share.
create table if not exists sessions (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  context    jsonb       not null,
  diagnostic jsonb,
  reflection text,
  reflection_embedding vector(768)
);

-- ── Checklist items ─────────────────────────────────────────────────────────
-- Backs BOTH the action plan (kind='action') and the risk register (kind='risk').
-- Every row shown to a user has verified=true; the audit columns record how it
-- got there.
create table if not exists checklist_items (
  id                    serial primary key,
  session_id            uuid not null references sessions(id) on delete cascade,
  kind                  text not null,          -- 'action' | 'risk'
  ord                   int  not null default 0, -- display order
  construct             text,                    -- dominant trust construct (actions)
  risk                  text,                    -- risk key (risk register)
  content               text not null,           -- the step / mitigation shown to the user
  source_label          text,                    -- cited evidence source ('A'…'F')
  verified              boolean not null default false,
  verification_attempts int  not null default 0, -- entailment attempts made
  fallback_used         boolean not null default false,
  created_at            timestamptz not null default now()
);

create index if not exists checklist_items_session_idx on checklist_items (session_id);

-- ── Verification audit log ──────────────────────────────────────────────────
-- Every entailment check (pass or fail) is recorded here for auditability.
create table if not exists checklist_verification_log (
  id           serial primary key,
  session_id   uuid,
  item_kind    text,                             -- 'action' | 'risk'
  claim        text,                             -- the generated claim being checked
  source_label text,
  attempt      int,                              -- 1-based attempt number
  passed       boolean,
  fallback_used boolean not null default false,
  detail       text,
  created_at   timestamptz not null default now()
);

create index if not exists checklist_verification_log_session_idx
  on checklist_verification_log (session_id);
