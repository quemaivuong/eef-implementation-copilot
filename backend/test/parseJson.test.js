import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseJsonLoose } from '../src/llm/index.js';

test('parses a bare JSON object', () => {
  assert.deepEqual(parseJsonLoose('{"a":1}'), { a: 1 });
});

test('parses JSON inside a ```json fence', () => {
  const out = parseJsonLoose('Here you go:\n```json\n{"steps":[1,2]}\n```\nthanks');
  assert.deepEqual(out, { steps: [1, 2] });
});

test('parses JSON wrapped in prose', () => {
  const out = parseJsonLoose('The result is {"constructs":{"technological":2}} overall.');
  assert.deepEqual(out, { constructs: { technological: 2 } });
});

test('parses a JSON array', () => {
  assert.deepEqual(parseJsonLoose('```\n[1,2,3]\n```'), [1, 2, 3]);
});

test('throws on text with no JSON', () => {
  assert.throws(() => parseJsonLoose('no json here'));
});
