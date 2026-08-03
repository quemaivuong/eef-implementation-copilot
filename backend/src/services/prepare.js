// Prepare phase — the Implementation Audit (action plan + risk register).
//
// - Retrieve relevant chunks via pgvector cosine search.
// - LLM writes 4 action steps from ONLY those chunks, each citing its
//   source_label, tagged with the trust construct it serves; ordered so the
//   leader's dominant construct leads.
// - Risk register: for each flagged risk, a mitigation grounded in
//   risk-specific evidence.
// - EVERY item passes an entailment check; on failure it is regenerated once,
//   then falls back to a hardcoded safe default. Never shown unverified, never
//   dropped. Failures are logged (see verification.js).

import { getProvider, parseJsonLoose } from '../llm/index.js';
import { query } from '../db.js';
import { retrieveChunks } from './retrieval.js';
import { verifyWithRetry } from './verification.js';
import {
  CONSTRUCTS,
  RISKS,
  RISK_LABELS,
  RISK_FLAG_THRESHOLD,
  NO_PRODUCT_RULE,
  ACTION_FALLBACK,
  RISK_FALLBACKS,
} from './constants.js';

async function loadSession(sessionId) {
  const { rows } = await query(
    `select id, context, diagnostic from sessions where id = $1`,
    [sessionId],
  );
  if (!rows.length) throw new Error('Session not found');
  return rows[0];
}

function evidenceBlock(chunks) {
  return chunks
    .map((c) => `[Source ${c.source_label} — ${c.source_name}]: ${c.text}`)
    .join('\n');
}

function evidenceForLabel(chunks, label) {
  return chunks
    .filter((c) => c.source_label === label)
    .map((c) => c.text)
    .join(' ');
}

function dominantConstruct(constructScores) {
  return [...CONSTRUCTS].sort((a, b) => (constructScores[b] || 0) - (constructScores[a] || 0))[0];
}

// ── Action plan ─────────────────────────────────────────────────────────────
async function generateActionPlan(context, diagnostic, chunks) {
  const system = `You are an EEF implementation co-pilot writing an action plan for a school leader.
${NO_PRODUCT_RULE}

Write EXACTLY 4 action steps. Use ONLY the supplied evidence — do not introduce facts that are not in it.
Each step must cite the single source_label ('A'–'F') it is grounded in, and be tagged with the ONE trust construct it most serves (technological, relational, epistemic, or procedural).

Respond with ONLY JSON:
{ "steps": [ { "construct": "...", "source_label": "A", "text": "one concrete action step" }, ... x4 ] }`;

  const prompt = `School context:
Subject: ${context.subject || '—'}; cohort: ${context.cohort || '—'}; intended outcome: ${context.outcome || '—'}; considering: ${context.considering || '—'}

Trust construct scores (0–3): ${JSON.stringify(diagnostic.constructs)}

EVIDENCE (use only this):
${evidenceBlock(chunks)}

Write the 4 action steps. JSON only.`;

  const raw = await getProvider().chat({ system, prompt, maxTokens: 900, temperature: 0.2 });
  const parsed = parseJsonLoose(raw);
  const steps = Array.isArray(parsed?.steps) ? parsed.steps.slice(0, 4) : [];
  return steps.map((s) => ({
    construct: CONSTRUCTS.includes(s.construct) ? s.construct : null,
    sourceLabel: String(s.source_label || '').trim().toUpperCase().slice(0, 1),
    text: String(s.text || '').trim(),
  }));
}

async function regenerateActionStep(context, chunks, construct) {
  const system = `You are an EEF implementation co-pilot. ${NO_PRODUCT_RULE}
Write ONE action step grounded ONLY in the supplied evidence, serving the "${construct}" trust construct, citing the single source_label it comes from.
Respond with ONLY JSON: { "source_label": "A", "text": "one concrete action step" }`;
  const prompt = `Intended outcome: ${context.outcome || '—'}; considering: ${context.considering || '—'}

EVIDENCE (use only this):
${evidenceBlock(chunks)}

JSON only.`;
  const raw = await getProvider().chat({ system, prompt, maxTokens: 300, temperature: 0.1 });
  const parsed = parseJsonLoose(raw);
  return {
    sourceLabel: String(parsed?.source_label || '').trim().toUpperCase().slice(0, 1),
    text: String(parsed?.text || '').trim(),
  };
}

// ── Risk register ───────────────────────────────────────────────────────────
async function generateMitigation(context, riskKey, chunks) {
  const system = `You are an EEF implementation co-pilot writing ONE risk mitigation for a school leader.
${NO_PRODUCT_RULE}

The risk is "${RISK_LABELS[riskKey]}". Write ONE concrete mitigation grounded ONLY in the supplied risk-specific evidence, citing the single source_label it comes from.
Respond with ONLY JSON: { "source_label": "B", "text": "one concrete mitigation" }`;
  const prompt = `Intended outcome: ${context.outcome || '—'}; considering: ${context.considering || '—'}

RISK-SPECIFIC EVIDENCE (use only this):
${evidenceBlock(chunks)}

JSON only.`;
  const raw = await getProvider().chat({ system, prompt, maxTokens: 300, temperature: 0.1 });
  const parsed = parseJsonLoose(raw);
  return {
    sourceLabel: String(parsed?.source_label || '').trim().toUpperCase().slice(0, 1),
    text: String(parsed?.text || '').trim(),
  };
}

// ── Orchestration ───────────────────────────────────────────────────────────
export async function runPrepare(sessionId) {
  const session = await loadSession(sessionId);
  const context = session.context;
  const diagnostic = session.diagnostic || { constructs: {}, risks: {} };

  // Clear any prior audit for this session so re-runs are idempotent.
  await query(`delete from checklist_items where session_id = $1`, [sessionId]);

  // --- Action plan ---
  const queryText = [context.outcome, context.considering, context.subject]
    .filter(Boolean)
    .join('. ');
  const chunks = await retrieveChunks(queryText, { k: 6 });

  const draftSteps = await generateActionPlan(context, diagnostic, chunks);

  const actions = [];
  for (let i = 0; i < 4; i++) {
    const draft = draftSteps[i] || { construct: null, sourceLabel: '', text: '' };
    const construct = draft.construct || CONSTRUCTS[i % CONSTRUCTS.length];

    // eslint-disable-next-line no-loop-func
    const generate = async (attempt) => {
      const s = attempt === 1 ? draft : await regenerateActionStep(context, chunks, construct);
      return {
        content: s.text,
        sourceLabel: s.sourceLabel,
        construct,
        evidenceText: evidenceForLabel(chunks, s.sourceLabel),
      };
    };

    const result = await verifyWithRetry({
      sessionId,
      itemKind: 'action',
      generate,
      fallbackContent: ACTION_FALLBACK,
    });
    actions.push({ ...result, construct });
  }

  // Order by dominant construct: highest construct score first.
  const cs = diagnostic.constructs || {};
  const constructRank = {};
  [...CONSTRUCTS]
    .sort((a, b) => (cs[b] || 0) - (cs[a] || 0))
    .forEach((c, idx) => (constructRank[c] = idx));
  actions.sort((a, b) => (constructRank[a.construct] ?? 99) - (constructRank[b.construct] ?? 99));

  // --- Risk register ---
  const flaggedRisks = RISKS.filter((r) => (diagnostic.risks?.[r] || 0) >= RISK_FLAG_THRESHOLD);
  const risks = [];
  for (const riskKey of flaggedRisks) {
    const riskChunks = await retrieveChunks(`${RISK_LABELS[riskKey]} ${context.considering || ''}`, {
      k: 4,
      riskTag: riskKey,
    });

    // eslint-disable-next-line no-loop-func
    const generate = async () => {
      const m = await generateMitigation(context, riskKey, riskChunks);
      return {
        content: m.text,
        sourceLabel: m.sourceLabel,
        risk: riskKey,
        evidenceText: evidenceForLabel(riskChunks, m.sourceLabel) || evidenceBlock(riskChunks),
      };
    };

    const result = await verifyWithRetry({
      sessionId,
      itemKind: 'risk',
      generate,
      fallbackContent: RISK_FALLBACKS[riskKey],
    });
    risks.push({ ...result, risk: riskKey });
  }

  // --- Persist ---
  await persistItems(sessionId, actions, risks);

  return {
    sessionId,
    dominantConstruct: dominantConstruct(cs),
    actions: actions.map((a, i) => ({
      ord: i + 1,
      construct: a.construct,
      content: a.content,
      sourceLabel: a.sourceLabel,
      fallbackUsed: a.fallbackUsed,
    })),
    risks: risks.map((r, i) => ({
      ord: i + 1,
      risk: r.risk,
      riskLabel: RISK_LABELS[r.risk],
      content: r.content,
      sourceLabel: r.sourceLabel,
      fallbackUsed: r.fallbackUsed,
    })),
  };
}

async function persistItems(sessionId, actions, risks) {
  let ord = 0;
  for (const a of actions) {
    ord += 1;
    await query(
      `insert into checklist_items
         (session_id, kind, ord, construct, content, source_label, verified, verification_attempts, fallback_used)
       values ($1,'action',$2,$3,$4,$5,true,$6,$7)`,
      [sessionId, ord, a.construct, a.content, a.sourceLabel, a.attempts, a.fallbackUsed],
    );
  }
  ord = 0;
  for (const r of risks) {
    ord += 1;
    await query(
      `insert into checklist_items
         (session_id, kind, ord, risk, content, source_label, verified, verification_attempts, fallback_used)
       values ($1,'risk',$2,$3,$4,$5,true,$6,$7)`,
      [sessionId, ord, r.risk, r.content, r.sourceLabel, r.attempts, r.fallbackUsed],
    );
  }
}
