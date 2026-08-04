// Claude provider — the local-dev target (LLM_PROVIDER=claude).
//
// Anthropic has no first-party embedding endpoint, so embed() delegates to the
// deterministic dev vectoriser (localEmbedding.js). chat() uses the Messages API.

import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { embedTextLocal, embedManyLocal } from './localEmbedding.js';

let client;
function getClient() {
  if (!client) {
    if (!config.claude.apiKey) {
      throw new Error('ANTHROPIC_API_KEY is not set (required when LLM_PROVIDER=claude).');
    }
    client = new Anthropic({ apiKey: config.claude.apiKey });
  }
  return client;
}

export const claudeProvider = {
  name: 'claude',

  // chat({ system, prompt, maxTokens, temperature }) -> string
  async chat({ system, prompt, maxTokens = 1024, temperature = 0.2 }) {
    const res = await getClient().messages.create({
      model: config.claude.model,
      max_tokens: maxTokens,
      temperature,
      system,
      messages: [{ role: 'user', content: prompt }],
    });
    return (res.content || [])
      .map((block) => (block.type === 'text' ? block.text : ''))
      .join('')
      .trim();
  },

  async embed(text) {
    return embedTextLocal(text);
  },

  async embedMany(texts) {
    return embedManyLocal(texts);
  },
};
