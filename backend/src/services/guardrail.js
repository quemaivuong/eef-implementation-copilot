// Post-generation product-name guardrail.
//
// The "never names a product" rule is stated in every prompt, but a prompt is a
// request, not a guarantee. This module is the enforcement step: any generated
// text that slips a product/vendor name through is treated as a verification
// failure by the pipeline (regenerate once, then hardcoded safe default), so
// nothing naming a product ever reaches the user.
//
// The list is a curated set of AI / EdTech products and major AI vendors. It is
// deliberately conservative — generic classroom words (e.g. "apple", "century")
// are excluded to avoid false positives. It is not exhaustive; the prompt rule
// remains the first line of defence and this backstops the common cases.

const PRODUCT_TERMS = [
  // Chat / LLM products
  'chatgpt', 'openai', 'anthropic', 'claude', 'gemini', 'google bard', 'bard',
  'copilot', 'llama', 'mistral', 'perplexity', 'grok', 'deepseek', 'notebooklm',
  // EdTech AI products
  'khanmigo', 'magicschool', 'eduaide', 'curipod', 'diffit', 'quizizz',
  'quizlet', 'grammarly', 'century tech', 'third space learning', 'sparx',
  'nearpod', 'kahoot', 'socrative', 'seesaw', 'duolingo',
  // Image / media gen
  'midjourney', 'dall-e', 'dalle', 'sora', 'runway',
  // Major vendors (as product/brand names)
  'microsoft', 'google', 'openai gpt', 'ibm watson',
];

// Build word-boundary regexes once. Hyphens/spaces in terms are matched literally.
const PATTERNS = PRODUCT_TERMS.map(
  (t) => new RegExp(`\\b${t.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i'),
);
// GPT with an optional version suffix: gpt, gpt-4, gpt4o, gpt 3.5, …
PATTERNS.push(/\bgpt[- ]?\d?(?:\.\d)?o?\b/i);

// Returns { flagged, matches } for a piece of generated text.
export function containsProductName(text) {
  if (!text) return { flagged: false, matches: [] };
  const matches = [];
  for (const re of PATTERNS) {
    const m = re.exec(text);
    if (m) matches.push(m[0]);
  }
  return { flagged: matches.length > 0, matches };
}

// Convenience boolean.
export function isProductClean(text) {
  return !containsProductName(text).flagged;
}
