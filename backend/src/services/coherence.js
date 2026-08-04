// PROTOTYPE PLACEHOLDER (README §"What's prototype vs spec'd"):
//   Cheap coherence gate. A heuristic on length / repetition / alphabetic ratio
//   that rejects obvious gibberish BEFORE any LLM call, so we don't spend a
//   scoring call on "asdfasdf". It is intentionally conservative — it only
//   blocks clear nonsense.
//
//   Production replacement: reuse the trust-construct classifier's confidence
//   score (no separate model) to reject low-confidence input.

const MIN_CHARS = 12;
const MIN_WORDS = 4;

export function checkCoherence(context) {
  // Concatenate the free-text fields the leader actually wrote.
  const text = [context.outcome, context.considering, context.cohort, context.subject]
    .filter(Boolean)
    .join(' ')
    .trim();

  if (text.length < MIN_CHARS) {
    return { ok: false, reason: 'Please add a little more detail so the diagnostic has something to work with.' };
  }

  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length < MIN_WORDS) {
    return { ok: false, reason: 'Please describe the context in a few more words.' };
  }

  // Alphabetic ratio — reject strings that are mostly symbols/digits.
  const letters = (text.match(/[a-z]/gi) || []).length;
  if (letters / text.length < 0.5) {
    return { ok: false, reason: 'That does not read as a description of a school context — please rephrase.' };
  }

  // Lexical diversity — reject "aaa aaa aaa" style repetition.
  const unique = new Set(words);
  if (words.length >= 6 && unique.size / words.length < 0.3) {
    return { ok: false, reason: 'That looks repetitive rather than descriptive — please rephrase.' };
  }

  // Average token length — long runs with no vowels are usually keyboard mashing.
  const vowelly = words.filter((w) => /[aeiou]/.test(w)).length;
  if (words.length >= 4 && vowelly / words.length < 0.4) {
    return { ok: false, reason: 'That does not look like readable text — please rephrase.' };
  }

  // Keyboard-mash detector — catches gibberish that still contains vowels
  // (e.g. "asdfgh qwerty zxcvbn"). Real prose rarely contains these runs.
  const KEYBOARD_RUNS = ['qwert', 'werty', 'asdf', 'sdfg', 'dfgh', 'zxcv', 'xcvb', 'cvbn', 'hjkl', 'uiop', 'tyui', 'ghjk'];
  const mashed = words.filter((w) => KEYBOARD_RUNS.some((k) => w.includes(k))).length;
  if (words.length >= 3 && mashed / words.length >= 0.4) {
    return { ok: false, reason: 'That does not look like readable text — please rephrase.' };
  }

  return { ok: true };
}
