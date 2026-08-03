// LLM provider abstraction.
//
// Business logic ONLY ever calls getProvider().chat() / .embed() / .embedMany().
// A single env var (LLM_PROVIDER) swaps Gemini (production) for Claude (dev).
// No vendor is hardcoded into the phase services.

import { config } from '../config.js';
import { claudeProvider } from './claudeProvider.js';
import { geminiProvider } from './geminiProvider.js';

const PROVIDERS = {
  claude: claudeProvider,
  gemini: geminiProvider,
};

export function getProvider() {
  const p = PROVIDERS[config.provider];
  if (!p) {
    throw new Error(
      `Unknown LLM_PROVIDER "${config.provider}". Use "claude" or "gemini".`,
    );
  }
  return p;
}

// Robust JSON extraction from a model response that may wrap JSON in prose or
// ```json fences. Returns the parsed object, or throws with the raw text.
export function parseJsonLoose(text) {
  if (!text) throw new Error('Empty model response');
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  // Grab the outermost {...} or [...] if there is surrounding prose.
  const start = candidate.search(/[{[]/);
  if (start === -1) throw new Error(`No JSON found in model response: ${text.slice(0, 200)}`);
  const open = candidate[start];
  const close = open === '{' ? '}' : ']';
  const end = candidate.lastIndexOf(close);
  const slice = candidate.slice(start, end + 1);
  return JSON.parse(slice);
}
