// Shared vocabulary for the diagnostic and audit.
//
// Framework provenance:
//   - technological / relational / epistemic are the three constructs of the
//     Triadic Trust Framework (Source E).
//   - procedural is NOT part of the Triadic Trust triad. It is an EEF
//     implementation-readiness dimension (Source D — "A School's Guide to
//     Implementation"): whether there is a structured-but-flexible process to
//     trial and review the change. It is scored alongside the trust constructs
//     and drives the Deliver low-workload-trial highlight.

export const CONSTRUCTS = ['technological', 'relational', 'epistemic', 'procedural'];

export const CONSTRUCT_LABELS = {
  technological: 'Technological trust',
  relational: 'Relational trust',
  epistemic: 'Epistemic trust',
  procedural: 'Procedural readiness (EEF)',
};

export const RISKS = ['cognitive_offloading', 'data_privacy', 'digital_divide'];

export const RISK_LABELS = {
  cognitive_offloading: 'Cognitive offloading',
  data_privacy: 'Data privacy',
  digital_divide: 'Digital divide',
};

// A risk is entered into the register when its score meets this threshold.
export const RISK_FLAG_THRESHOLD = 2; // 0–3 scale

// Guardrail reused verbatim across every prompt: this tool audits the DECISION
// and the MECHANISMS, and must never endorse a purchase or name a product.
export const NO_PRODUCT_RULE = [
  'CRITICAL RULES:',
  '- Never name, recommend, or endorse any specific product, brand, app, vendor, or tool.',
  '- Audit the implementation decision and the underlying mechanisms, not a purchase.',
  '- Never reference pupil-level or personal data; use cohort / need-pattern language only.',
  '- Build the leader\'s own judgement rather than making the choice for them.',
].join('\n');

// Hardcoded safe defaults used ONLY when a generated+regenerated item fails the
// entailment check. Never shown unverified; never silently dropped.
export const ACTION_FALLBACK =
  'Before committing, specify the single active ingredient you expect this approach to change, and agree how you will know it worked — grounded in the retrieved implementation guidance.';

export const RISK_FALLBACKS = {
  cognitive_offloading:
    'Design the trial so pupils still do the effortful thinking themselves — use the approach to prompt retrieval and self-explanation, not to supply finished answers.',
  data_privacy:
    'Do not proceed until you have confirmed the lawful basis, storage location, access controls, and retention period for any data involved, and completed the required impact assessment.',
  digital_divide:
    'Assume uneven device and connectivity access: keep the approach usable without reliable home access, and check no cohort is disadvantaged before scaling.',
};
