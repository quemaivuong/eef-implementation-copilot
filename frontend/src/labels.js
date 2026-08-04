// Display labels mirrored from the backend vocabulary.

// technological / relational / epistemic — Triadic Trust Framework (Source E).
// procedural — EEF implementation-readiness dimension (Source D), scored
// alongside the trust constructs; not part of the Triadic Trust triad.
export const CONSTRUCT_LABELS = {
  technological: 'Technological trust',
  relational: 'Relational trust',
  epistemic: 'Epistemic trust',
  procedural: 'Procedural readiness (EEF)',
};

export const CONSTRUCT_HELP = {
  technological: 'Does the tool reliably do what it claims in the classroom?',
  relational: 'Is the change done with staff and pupils, not to them?',
  epistemic: 'Does the approach fit how the subject is actually learned?',
  procedural: 'Is there a structured but flexible process to trial and review it?',
};

export const RISK_LABELS = {
  cognitive_offloading: 'Cognitive offloading',
  data_privacy: 'Data privacy',
  digital_divide: 'Digital divide',
};

// Evidence source names (A–F). Short names are shown on citation chips and in
// place of "Source X" in generated text; full names are used as tooltips.
export const SOURCE_NAMES = {
  A: 'Haßler et al. (2025)',
  B: 'DfE product safety expectations',
  C: 'EDSAFE SAFE Framework',
  D: 'EEF Implementation Guide',
  E: 'Triadic Trust Framework',
  F: 'EEF Teaching & Learning Toolkit',
};

export const SOURCE_FULL = {
  A: 'Haßler et al. (2025), EdTech Evidence Review (DfE)',
  B: 'DfE — Generative AI: product safety expectations',
  C: 'EDSAFE AI — SAFE Benchmarks Framework',
  D: 'EEF — A School’s Guide to Implementation (2024)',
  E: 'Triadic Trust Framework',
  F: 'EEF Teaching & Learning Toolkit',
};

export function sourceName(label) {
  return SOURCE_NAMES[label] || (label ? `Source ${label}` : '');
}

// Replace inline "Source X" references the model sometimes writes into generated
// text — including comma lists like "Source F, D" — with the real source names.
export function expandSources(text) {
  if (!text) return text;
  return String(text).replace(
    /Sources?\s+([A-F](?:(?:\s*,\s*(?:and\s+)?|\s+and\s+)[A-F])*)/g,
    (_m, group) =>
      group
        .split(/\s*,\s*|\s+and\s+/)
        .filter(Boolean)
        .map((l) => SOURCE_NAMES[l] || `Source ${l}`)
        .join(', '),
  );
}

export const PHASES = ['Explore', 'Prepare', 'Deliver', 'Sustain'];
