// Explore phase — the diagnostic.
//
// 1. Cheap coherence gate rejects gibberish before any LLM call.
// 2. LLM scores the context 0–3 against four trust constructs and three risks,
//    and asks two follow-up questions specific to THIS context.
// 3. Persist the session + diagnostic.

import { getProvider, parseJsonLoose } from '../llm/index.js';
import { query } from '../db.js';
import { checkCoherence } from './coherence.js';
import { isProductClean } from './guardrail.js';
import { CONSTRUCTS, RISKS, NO_PRODUCT_RULE } from './constants.js';

function clampScore(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.round(n)));
}

function contextSummary(c) {
  return [
    `Phase: ${c.phase || '—'}`,
    `Subject: ${c.subject || '—'}`,
    `Cohort (need-pattern, no pupil data): ${c.cohort || '—'}`,
    `Intended outcome: ${c.outcome || '—'}`,
    `What they are considering: ${c.considering || '—'}`,
  ].join('\n');
}

const SYSTEM = `You are an EEF implementation co-pilot for a school leader deciding whether and how to adopt an AI approach.
${NO_PRODUCT_RULE}

You score the leader's context against a trust-and-readiness framework and ask two clarifying questions.

The first three constructs are the Triadic Trust Framework; the fourth is an EEF implementation-readiness dimension from "A School's Guide to Implementation". Score each 0–3, where 0 = no signal / not addressed, 3 = strongly evidenced:
- technological (trust): whether the tool reliably does what it claims under classroom conditions.
- relational (trust): whether the change is done WITH staff and pupils rather than TO them.
- epistemic (trust): whether the approach fits how the subject is actually learned.
- procedural (EEF readiness): whether there is a structured but flexible, low-stakes process to trial and review it.

Implementation risks (score 0–3, where 0 = not a concern here, 3 = a serious concern here):
- cognitive_offloading: the approach may reduce the effortful thinking that drives learning.
- data_privacy: the approach may involve personal data without a clear lawful/safe basis.
- digital_divide: uneven device/connectivity access may disadvantage some pupils.

Respond with ONLY a JSON object of this exact shape:
{
  "constructs": { "technological": 0-3, "relational": 0-3, "epistemic": 0-3, "procedural": 0-3 },
  "risks": { "cognitive_offloading": 0-3, "data_privacy": 0-3, "digital_divide": 0-3 },
  "followups": ["question 1 specific to this context", "question 2 specific to this context"]
}`;

export async function runExplore(context) {
  const gate = checkCoherence(context);
  if (!gate.ok) {
    return { ok: false, reason: gate.reason };
  }

  const prompt = `School context:\n${contextSummary(context)}\n\nScore it and ask two follow-up questions. JSON only.`;
  const raw = await getProvider().chat({ system: SYSTEM, prompt, maxTokens: 700, temperature: 0.2 });
  const parsed = parseJsonLoose(raw);

  const constructs = {};
  for (const k of CONSTRUCTS) constructs[k] = clampScore(parsed?.constructs?.[k]);
  const risks = {};
  for (const k of RISKS) risks[k] = clampScore(parsed?.risks?.[k]);

  let followups = Array.isArray(parsed?.followups) ? parsed.followups.slice(0, 2) : [];
  // Drop any follow-up that names a product — never surface an unclean question.
  followups = followups.map((q) => String(q).trim()).filter((q) => q && isProductClean(q));

  const diagnostic = { constructs, risks, followups };

  const { rows } = await query(
    `insert into sessions (context, diagnostic) values ($1, $2) returning id, created_at`,
    [JSON.stringify(context), JSON.stringify(diagnostic)],
  );

  return { ok: true, sessionId: rows[0].id, createdAt: rows[0].created_at, context, diagnostic };
}
