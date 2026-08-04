// Evidence corpus for the EEF Implementation Co-Pilot.
//
// Sources and licensing:
//   A — Haßler et al. (2025), EdTech Evidence Review (DfE-commissioned).
//       Published under the Open Government Licence v3.0, so its content may be
//       copied and adapted — including commercially — provided the source is
//       acknowledged (see ATTRIBUTION below). The chunks below are adapted
//       summaries of the review's finalised structure.
//   B — DfE, "Generative AI: product safety expectations" (© Crown copyright,
//       OGL v3.0).
//   C — EDSAFE AI Alliance, SAFE Benchmarks Framework (Safety, Accountability,
//       Fairness, Efficacy).
//   D — Education Endowment Foundation, "A School's Guide to Implementation"
//       (2024 update).
//   E — Triadic Trust Framework (the author's own workshop-presented work).
//       Summarised from the author's account; the author is the source of truth.
//   F — EEF Teaching & Learning Toolkit.
//
// Chunk text below is real, framework-accurate content (paraphrased/adapted),
// not the earlier [PLACEHOLDER] strings. Sources A–D reflect the actual,
// verified structure of each document; E reflects the author's stated summary.
//
// risk_tag is set only on chunks that speak to a specific implementation risk,
// so the risk register can retrieve risk-specific mitigations. The three risk
// keys must match the Explore diagnostic:
//   'cognitive_offloading' | 'data_privacy' | 'digital_divide'.

export const ATTRIBUTION = {
  A: 'Contains material from Haßler et al. (2025) EdTech Evidence Review, ' +
     '© Crown copyright, licensed under the Open Government Licence v3.0.',
  B: 'Contains public sector information from DfE "Generative AI: product ' +
     'safety expectations", licensed under the Open Government Licence v3.0.',
  D: 'Summarised from the Education Endowment Foundation, "A School\'s Guide ' +
     'to Implementation" (2024).',
};

export const SOURCES = {
  A: 'Haßler et al. (2025), EdTech Evidence Review (DfE)',
  B: 'DfE — Generative AI: product safety expectations',
  C: 'EDSAFE AI — SAFE Benchmarks Framework',
  D: 'EEF — A School\'s Guide to Implementation (2024)',
  E: 'Triadic Trust Framework',
  F: 'EEF Teaching & Learning Toolkit',
};

// Each chunk: { source_label, text, risk_tag? }
export const CHUNKS = [
  // ── A: Haßler et al. (2025) EdTech Evidence Review ────────────────────────
  // Practitioner feedback produced nine revised mechanism clusters plus 15
  // building blocks (intermediate outcomes) across student, teacher and
  // whole-school levels.
  { source_label: 'A', text: 'The EdTech Evidence Review organises effective practice into nine mechanism clusters: grounding technology in pedagogical processes; grounding technology in inclusion and accessibility; applying diverse media for learning; creating dynamic feedback; leveraging technology for adaptive teaching; planning for implementation; guiding the development of reflective and personalised environments; managing game-based learning and gamification; and scaffolding collaborative learning.' },
  { source_label: 'A', text: 'Across the nine mechanism clusters, applying diverse media for learning and grounding technology in sound pedagogy showed the strongest positive association with pupil attainment. The gain comes from the pedagogical mechanism the technology enables, not from the technology itself.' },
  { source_label: 'A', text: 'The review maps 15 building blocks — intermediate outcomes organised across student, teacher and whole-school levels — that connect a technology-supported approach to eventual attainment. Leaders should identify which intermediate outcome a change is meant to move before adopting it.' },
  { source_label: 'A', text: 'Grounding technology in pedagogical processes means the tool should support the effortful thinking that drives learning rather than perform it for pupils; technology that simply supplies answers weakens the mechanism the cluster depends on.', risk_tag: 'cognitive_offloading' },
  { source_label: 'A', text: 'Grounding technology in inclusion and accessibility asks leaders to check that a change does not depend on resources some pupils lack, so that uneven device or connectivity access does not widen gaps.', risk_tag: 'digital_divide' },

  // ── B: DfE Generative AI — product safety expectations ────────────────────
  // Categories: filtering, monitoring, security, privacy, intellectual
  // property, design & testing, governance.
  { source_label: 'B', text: 'The DfE product safety expectations for generative AI in education are organised into categories covering filtering, monitoring, security, privacy, intellectual property, design and testing, and governance. Leaders should evidence each category before a tool reaches pupils.' },
  { source_label: 'B', text: 'Under the privacy and security expectations, a generative AI product must not process personal data without a lawful basis, must store it securely, limit access, and set clear retention periods; a data protection impact assessment is expected before use.', risk_tag: 'data_privacy' },
  { source_label: 'B', text: 'Under governance, leaders should confirm what data a product collects, where it is processed, who can access it, and how outputs are checked, and record that assessment before any classroom trial.', risk_tag: 'data_privacy' },
  { source_label: 'B', text: 'The filtering and monitoring expectations require that pupil-facing tools block harmful content and allow staff oversight; these are prerequisites, not optional add-ons.' },

  // ── C: EDSAFE AI — SAFE Benchmarks ────────────────────────────────────────
  // Safety, Accountability, Fairness, Efficacy.
  { source_label: 'C', text: 'The EDSAFE SAFE framework sets four benchmarks — Safety, Accountability, Fairness, and Efficacy — for responsible AI in education, each of which a leader should be able to evidence for their specific context.' },
  { source_label: 'C', text: 'The Fairness benchmark warns that uneven access to devices or connectivity can widen attainment gaps if a tool becomes central to learning; leaders should check no cohort is disadvantaged before scaling.', risk_tag: 'digital_divide' },
  { source_label: 'C', text: 'The Efficacy benchmark expects a small, monitored trial with a clear, pre-agreed success measure before an approach is scaled, and the Accountability benchmark expects a named owner for the decision.' },

  // ── D: EEF — A School's Guide to Implementation (2024) ────────────────────
  // Three recommendations (Engage, Unite, Reflect); the Explore–Prepare–
  // Deliver–Sustain cycle sits within one overarching recommendation as a
  // structured-but-flexible process, not a rigid linear checklist.
  { source_label: 'D', text: 'The EEF guide frames implementation around three recommendations describing the behaviours that drive it: Engage, Unite, and Reflect. These behaviours run throughout, rather than being one-off steps.' },
  { source_label: 'D', text: 'The familiar Explore, Prepare, Deliver, Sustain cycle sits within a single overarching recommendation: treat implementation as a structured but flexible process, not a rigid linear checklist, revisiting stages as understanding develops.' },
  { source_label: 'D', text: 'A key role for leaders during Delivery is to support staff wellbeing, manage expectations, and encourage buy-in, because personal stress and burnout can themselves become a barrier to implementation.' },
  { source_label: 'D', text: 'The guide advises specifying the active ingredients of an approach and running a deliberately low-workload, time-limited first trial before committing to wider rollout, so staff can judge it without a large upfront cost.' },

  // ── E: Triadic Trust Framework (author's own) ─────────────────────────────
  // Three constructs: technological, relational, epistemic. Developed across
  // Vietnam and Azerbaijan contexts. (Procedural readiness is an EEF
  // implementation concept, Source D — not part of this triad.)
  { source_label: 'E', text: 'The Triadic Trust Framework distinguishes three constructs a leader must attend to when adopting an approach: technological trust — whether the tool reliably does what it claims under classroom conditions; relational trust — whether staff and pupils feel the change is done with them rather than to them; and epistemic trust — whether the approach is compatible with how the subject is actually learned. The framework was developed across Vietnam and Azerbaijan school contexts.' },
  { source_label: 'E', text: 'Epistemic trust is undermined when a technology encourages pupils to offload the thinking that constitutes learning the subject; preserving epistemic trust means keeping the pupil doing the disciplinary reasoning.', risk_tag: 'cognitive_offloading' },
  { source_label: 'E', text: 'Relational trust grows when a change is trialled openly with staff and pupils and their experience is used to decide whether to continue, rather than the decision being imposed.' },

  // ── F: EEF Teaching & Learning Toolkit ────────────────────────────────────
  { source_label: 'F', text: 'The Toolkit finds feedback and metacognition strategies show consistently high impact for low cost when the underlying mechanism is preserved rather than replaced by the technology.' },
  { source_label: 'F', text: 'Approaches that depend on out-of-school access risk disadvantaging pupils without reliable devices or connectivity at home, so leaders should keep an approach usable without home access.', risk_tag: 'digital_divide' },
  { source_label: 'F', text: 'The Toolkit notes the highest-impact uses of technology support existing effective teaching rather than replacing it.' },
];
