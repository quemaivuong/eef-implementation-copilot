// PROTOTYPE PLACEHOLDER (README §"What's prototype vs spec'd"):
//   Deterministic hashing vectoriser. It captures LEXICAL similarity only — two
//   texts that share words land near each other; paraphrases do not. That is
//   good enough to make pgvector retrieval demonstrably work in local dev
//   without an embedding API.
//
//   Production replacement: a real embedding model — the Gemini provider's
//   embed() (text-embedding-004). Because the dimension (768) matches, swapping
//   providers needs no schema change; only a reseed so vectors are comparable.

import { config } from '../config.js';

const DIM = config.embedDim || 768;

function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

// FNV-1a 32-bit hash → stable index + sign for a token.
function hash32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function embedTextLocal(text) {
  const vec = new Array(DIM).fill(0);
  const tokens = tokenize(text);
  for (const tok of tokens) {
    const h = hash32(tok);
    const idx = h % DIM;
    const sign = (h >>> 31) & 1 ? 1 : -1;
    vec[idx] += sign;
  }
  // L2-normalise so cosine distance is meaningful.
  let norm = Math.sqrt(vec.reduce((s, x) => s + x * x, 0));
  if (norm === 0) norm = 1;
  return vec.map((x) => x / norm);
}

export function embedManyLocal(texts) {
  return texts.map(embedTextLocal);
}
