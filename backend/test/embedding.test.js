import { test } from 'node:test';
import assert from 'node:assert/strict';
import { embedTextLocal } from '../src/llm/localEmbedding.js';

function cosine(a, b) {
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot; // vectors are L2-normalised, so dot == cosine
}

test('produces a 768-dim vector', () => {
  assert.equal(embedTextLocal('data privacy and retention').length, 768);
});

test('is deterministic', () => {
  const a = embedTextLocal('adaptive teaching and feedback');
  const b = embedTextLocal('adaptive teaching and feedback');
  assert.deepEqual(a, b);
});

test('is L2-normalised', () => {
  const v = embedTextLocal('grounding technology in sound pedagogy');
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  assert.ok(Math.abs(norm - 1) < 1e-9, `norm was ${norm}`);
});

test('lexically similar text is closer than unrelated text', () => {
  const q = embedTextLocal('data privacy impact assessment retention');
  const near = embedTextLocal('complete a data protection impact assessment and set retention periods');
  const far = embedTextLocal('scaffolding collaborative learning with diverse media');
  assert.ok(cosine(q, near) > cosine(q, far));
});
