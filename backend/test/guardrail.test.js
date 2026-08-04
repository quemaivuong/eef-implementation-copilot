import { test } from 'node:test';
import assert from 'node:assert/strict';
import { containsProductName, isProductClean } from '../src/services/guardrail.js';

test('flags named AI products', () => {
  for (const s of [
    'Trial ChatGPT with one class first.',
    'Use Khanmigo to support feedback.',
    'Roll out Microsoft Copilot across the department.',
    'Ask pupils to draft with Gemini.',
    'Compare GPT-4 outputs to teacher marking.',
  ]) {
    assert.equal(containsProductName(s).flagged, true, `should flag: ${s}`);
  }
});

test('does not flag clean, mechanism-focused text', () => {
  for (const s of [
    'Design the trial so pupils still do the effortful thinking themselves.',
    'Confirm the lawful basis and retention period before any classroom trial.',
    'Keep the approach usable without reliable home access.',
    'Agree a single, observable success measure in advance.',
  ]) {
    assert.equal(isProductClean(s), true, `should be clean: ${s}`);
  }
});

test('does not false-positive on common classroom words', () => {
  // "apples", "21st century", plain "AI" should not trip the guard.
  assert.equal(isProductClean('Pupils sorted apples in a 21st century AI-supported lesson.'), true);
});

test('returns the matched terms', () => {
  const r = containsProductName('Use ChatGPT and Grammarly together.');
  assert.equal(r.flagged, true);
  assert.ok(r.matches.length >= 2);
});

test('empty input is clean', () => {
  assert.equal(isProductClean(''), true);
  assert.equal(containsProductName(null).flagged, false);
});
