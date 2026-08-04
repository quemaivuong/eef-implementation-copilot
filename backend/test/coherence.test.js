import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkCoherence } from '../src/services/coherence.js';

test('accepts a normal school context', () => {
  const r = checkCoherence({
    subject: 'Key Stage 3 science',
    cohort: 'a class with a wide prior-attainment spread',
    outcome: 'improve pupils reasoning in written explanations',
    considering: 'an approach that prompts self-explanation',
  });
  assert.equal(r.ok, true);
});

test('rejects too-short input', () => {
  const r = checkCoherence({ outcome: 'hi', considering: '' });
  assert.equal(r.ok, false);
  assert.match(r.reason, /more detail/i);
});

test('rejects keyboard-mashing gibberish', () => {
  const r = checkCoherence({ outcome: 'asdfgh qwerty zxcvbn hjkl bnm', considering: '' });
  assert.equal(r.ok, false);
});

test('rejects mostly-symbol input', () => {
  const r = checkCoherence({ outcome: '#### @@@@ !!!! $$$$ %%%%', considering: '' });
  assert.equal(r.ok, false);
});

test('rejects repetitive input', () => {
  const r = checkCoherence({ outcome: 'aaa aaa aaa aaa aaa aaa aaa', considering: '' });
  assert.equal(r.ok, false);
});
