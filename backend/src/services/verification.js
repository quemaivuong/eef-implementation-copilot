// Entailment verification.
//
// PROTOTYPE PLACEHOLDER (README §"What's prototype vs spec'd"):
//   A second LLM yes/no call that asks whether the cited evidence entails the
//   generated claim. Every claim shown to a user passes this check.
//
//   Production replacement: a fine-tuned DeBERTa NLI model — cheaper, faster,
//   and more auditable than a general LLM for a binary entailment decision.

import { getProvider } from '../llm/index.js';
import { query } from '../db.js';
import { containsProductName } from './guardrail.js';

// Returns true iff the evidence supports the claim.
export async function checkEntailment(claim, evidenceText) {
  const system =
    'You are a strict fact-checker. Decide only whether the EVIDENCE supports the CLAIM. ' +
    'Answer with exactly one word: YES or NO. If the evidence does not clearly support the claim, answer NO.';
  const prompt =
    `EVIDENCE:\n${evidenceText}\n\nCLAIM:\n${claim}\n\n` +
    'Does the evidence support the claim? Answer YES or NO.';

  const res = await getProvider().chat({ system, prompt, maxTokens: 5, temperature: 0 });
  return /\byes\b/i.test(res);
}

// Record every entailment attempt (pass or fail) for audit.
export async function logVerification({
  sessionId,
  itemKind,
  claim,
  sourceLabel,
  attempt,
  passed,
  fallbackUsed = false,
  detail = null,
}) {
  await query(
    `insert into checklist_verification_log
       (session_id, item_kind, claim, source_label, attempt, passed, fallback_used, detail)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [sessionId, itemKind, claim, sourceLabel, attempt, passed, fallbackUsed, detail],
  );
}

// Verify a claim; on failure regenerate once; on second failure fall back to a
// safe hardcoded default. Never returns unverified text; never drops the item.
//
//   generate(attempt)  -> async () => ({ content, sourceLabel, evidenceText })
//   fallbackContent    -> string used if both attempts fail
export async function verifyWithRetry({
  sessionId,
  itemKind,
  generate,
  fallbackContent,
}) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const candidate = await generate(attempt);

    // An item is only shown if it is BOTH entailed by its evidence AND free of
    // any product/vendor name. A product-name slip fails the check exactly like
    // a failed entailment — regenerate, then fall back to a safe default.
    const gr = containsProductName(candidate.content);
    const entailed = gr.flagged ? false : await checkEntailment(candidate.content, candidate.evidenceText);
    const passed = entailed && !gr.flagged;

    await logVerification({
      sessionId,
      itemKind,
      claim: candidate.content,
      sourceLabel: candidate.sourceLabel,
      attempt,
      passed,
      detail: gr.flagged ? `Blocked by product-name guardrail: ${gr.matches.join(', ')}` : null,
    });
    if (passed) {
      return {
        content: candidate.content,
        sourceLabel: candidate.sourceLabel,
        construct: candidate.construct ?? null,
        risk: candidate.risk ?? null,
        verified: true,
        attempts: attempt,
        fallbackUsed: false,
      };
    }
  }

  // Both attempts failed → hardcoded safe default (still counts as verified-safe).
  await logVerification({
    sessionId,
    itemKind,
    claim: fallbackContent,
    sourceLabel: null,
    attempt: 3,
    passed: true,
    fallbackUsed: true,
    detail: 'Both generation attempts failed entailment; used hardcoded safe default.',
  });
  return {
    content: fallbackContent,
    sourceLabel: null,
    construct: null,
    risk: null,
    verified: true,
    attempts: 2,
    fallbackUsed: true,
  };
}
