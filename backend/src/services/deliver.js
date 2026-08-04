// Deliver phase — a low-workload first-trial design.
//
// A leader can run this trial BEFORE committing. It is highlighted when the
// procedural readiness dimension (EEF, Source D) dominates the diagnostic (that
// leader most needs a clear, low-stakes process). Grounded in retrieved
// evidence and entailment-checked like every other generated claim.

import { getProvider, parseJsonLoose } from '../llm/index.js';
import { query } from '../db.js';
import { retrieveChunks } from './retrieval.js';
import { checkEntailment, logVerification } from './verification.js';
import { isProductClean } from './guardrail.js';
import { CONSTRUCTS, NO_PRODUCT_RULE } from './constants.js';

const DELIVER_FALLBACK = {
  summary:
    'Run a short, time-limited first trial with one class and one clearly defined success measure, keeping staff workload low, before deciding whether to go further.',
  steps: [
    'Pick one class and a two-to-three week window.',
    'Agree a single, observable success measure in advance.',
    'Keep the approach usable without extra preparation for staff.',
    'Review against the measure before deciding whether to continue.',
  ],
};

function proceduralDominates(constructScores) {
  const sorted = [...CONSTRUCTS].sort((a, b) => (constructScores[b] || 0) - (constructScores[a] || 0));
  return sorted[0] === 'procedural';
}

async function loadSession(sessionId) {
  const { rows } = await query(`select context, diagnostic from sessions where id = $1`, [sessionId]);
  if (!rows.length) throw new Error('Session not found');
  return rows[0];
}

export async function runDeliver(sessionId) {
  const { context, diagnostic } = await loadSession(sessionId);
  const constructs = diagnostic?.constructs || {};
  const highlight = proceduralDominates(constructs);

  const chunks = await retrieveChunks(
    `low-workload first trial pilot success measure ${context.considering || ''} ${context.outcome || ''}`,
    { k: 4 },
  );
  const evidence = chunks
    .map((c) => `[Source ${c.source_label} — ${c.source_name}]: ${c.text}`)
    .join('\n');

  const system = `You are an EEF implementation co-pilot designing a LOW-WORKLOAD first trial for a school leader.
${NO_PRODUCT_RULE}

Design a small trial the leader can run before committing. Ground it ONLY in the supplied evidence and cite the single source_label it comes from.
Respond with ONLY JSON:
{ "source_label": "D", "summary": "one-sentence trial summary", "steps": ["step","step","step"] }`;

  const prompt = `Intended outcome: ${context.outcome || '—'}; considering: ${context.considering || '—'}

EVIDENCE (use only this):
${evidence}

JSON only.`;

  let design = DELIVER_FALLBACK;
  let sourceLabel = null;
  let fallbackUsed = true;

  try {
    const raw = await getProvider().chat({ system, prompt, maxTokens: 500, temperature: 0.2 });
    const parsed = parseJsonLoose(raw);
    const label = String(parsed?.source_label || '').trim().toUpperCase().slice(0, 1);
    const summary = String(parsed?.summary || '').trim();
    const steps = Array.isArray(parsed?.steps) ? parsed.steps.map((s) => String(s).trim()).filter(Boolean) : [];
    const evidenceText = chunks.filter((c) => c.source_label === label).map((c) => c.text).join(' ');

    // Must be entailed AND free of any product name (summary and every step).
    const clean = isProductClean(summary) && steps.every(isProductClean);
    const passed = clean && summary && (await checkEntailment(summary, evidenceText || evidence));
    await logVerification({
      sessionId,
      itemKind: 'deliver',
      claim: summary,
      sourceLabel: label,
      attempt: 1,
      passed: Boolean(passed),
    });

    if (passed) {
      design = { summary, steps: steps.length ? steps : DELIVER_FALLBACK.steps };
      sourceLabel = label;
      fallbackUsed = false;
    } else {
      await logVerification({
        sessionId,
        itemKind: 'deliver',
        claim: DELIVER_FALLBACK.summary,
        sourceLabel: null,
        attempt: 2,
        passed: true,
        fallbackUsed: true,
        detail: 'Deliver design failed entailment; used hardcoded safe default.',
      });
    }
  } catch (err) {
    await logVerification({
      sessionId,
      itemKind: 'deliver',
      claim: DELIVER_FALLBACK.summary,
      sourceLabel: null,
      attempt: 2,
      passed: true,
      fallbackUsed: true,
      detail: `Deliver generation error; used hardcoded safe default: ${err.message}`,
    });
  }

  return {
    sessionId,
    highlight, // true when procedural construct dominates
    design: { ...design, sourceLabel, fallbackUsed },
  };
}
