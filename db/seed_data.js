// Placeholder evidence corpus for the EEF Implementation Co-Pilot.
//
// PROTOTYPE PLACEHOLDER (README §"What's prototype vs spec'd"):
//   The `text` fields are `[PLACEHOLDER]` stand-ins. For the real build, replace
//   each with the actual source text and re-run `npm run seed`. The structure
//   (source_label, source_name, risk_tag) is production-shaped and should be
//   kept — only the prose is a placeholder.
//
// risk_tag is set only on chunks that speak to a specific implementation risk,
// so the risk register can retrieve risk-specific mitigations. The three risk
// keys must match the Explore diagnostic:
//   'cognitive_offloading' | 'data_privacy' | 'digital_divide'.

export const SOURCES = {
  A: 'Haßler review of EdTech evidence',
  B: 'DfE product-safety expectations for AI in education',
  C: 'EDSAFE AI SAFE framework',
  D: 'EEF Implementation Guidance',
  E: 'Triadic Trust Framework',
  F: 'EEF Teaching & Learning Toolkit',
};

// Each chunk: { source_label, text, risk_tag? }
export const CHUNKS = [
  // ── A: Haßler review ──────────────────────────────────────────────────────
  { source_label: 'A', text: '[PLACEHOLDER] Haßler review — effect sizes for technology-supported approaches are highly heterogeneous; gains depend on the teaching mechanism the tool enables, not the tool itself.' },
  { source_label: 'A', text: '[PLACEHOLDER] Haßler review — the strongest effects appear where technology is used to prompt pupil self-explanation and retrieval rather than to deliver content passively.' },
  { source_label: 'A', text: '[PLACEHOLDER] Haßler review — over-reliance on tools that supply answers can reduce the retrieval effort that drives durable learning.', risk_tag: 'cognitive_offloading' },

  // ── B: DfE product-safety expectations ────────────────────────────────────
  { source_label: 'B', text: '[PLACEHOLDER] DfE expectations — generative AI products used in schools must not process pupil personal data without a lawful basis and a completed data protection impact assessment.', risk_tag: 'data_privacy' },
  { source_label: 'B', text: '[PLACEHOLDER] DfE expectations — leaders should confirm where data is stored, who can access it, and how long it is retained before any classroom trial.', risk_tag: 'data_privacy' },
  { source_label: 'B', text: '[PLACEHOLDER] DfE expectations — filtering, monitoring and age-appropriate design are prerequisites, not optional add-ons, for any pupil-facing tool.' },

  // ── C: EDSAFE AI SAFE framework ───────────────────────────────────────────
  { source_label: 'C', text: '[PLACEHOLDER] EDSAFE SAFE — the S (Safety) benchmark asks leaders to evidence that a tool has been risk-assessed for the specific cohort before deployment.' },
  { source_label: 'C', text: '[PLACEHOLDER] EDSAFE SAFE — the F (Fairness) benchmark warns that uneven access to devices or connectivity can widen attainment gaps if a tool becomes central to learning.', risk_tag: 'digital_divide' },
  { source_label: 'C', text: '[PLACEHOLDER] EDSAFE SAFE — the E (Efficacy) benchmark expects a small, monitored trial with a clear success measure before scaling.' },

  // ── D: EEF Implementation Guidance ────────────────────────────────────────
  { source_label: 'D', text: '[PLACEHOLDER] EEF Implementation Guidance — treat implementation as a staged process (Explore, Prepare, Deliver, Sustain), not a single adoption event.' },
  { source_label: 'D', text: '[PLACEHOLDER] EEF Implementation Guidance — specify the active ingredients of an approach and run a time-limited pilot before committing to whole-school rollout.' },
  { source_label: 'D', text: '[PLACEHOLDER] EEF Implementation Guidance — leaders should plan for the human and organisational supports a change needs, not only the tool itself.' },
  { source_label: 'D', text: '[PLACEHOLDER] EEF Implementation Guidance — a first trial should be deliberately low-workload so staff can judge the approach without a large upfront cost.' },

  // ── E: Triadic Trust Framework ────────────────────────────────────────────
  { source_label: 'E', text: '[PLACEHOLDER] Triadic Trust — technological trust concerns whether the tool reliably does what it claims under classroom conditions.' },
  { source_label: 'E', text: '[PLACEHOLDER] Triadic Trust — relational trust concerns whether staff and pupils feel the change is done with them rather than to them.' },
  { source_label: 'E', text: '[PLACEHOLDER] Triadic Trust — epistemic trust concerns whether the approach is compatible with how the subject is actually learned.', risk_tag: 'cognitive_offloading' },
  { source_label: 'E', text: '[PLACEHOLDER] Triadic Trust — procedural trust concerns whether there is a clear, low-stakes process for trialling and reviewing the change.' },

  // ── F: EEF Teaching & Learning Toolkit ────────────────────────────────────
  { source_label: 'F', text: '[PLACEHOLDER] Toolkit — feedback and metacognition strategies show consistently high impact for low cost when the mechanism is preserved.' },
  { source_label: 'F', text: '[PLACEHOLDER] Toolkit — approaches that depend on out-of-school access risk disadvantaging pupils without reliable devices or connectivity at home.', risk_tag: 'digital_divide' },
  { source_label: 'F', text: '[PLACEHOLDER] Toolkit — the highest-impact uses of technology support existing effective teaching rather than replacing it.' },
];
