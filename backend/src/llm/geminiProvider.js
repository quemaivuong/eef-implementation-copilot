// Gemini provider — the production target (LLM_PROVIDER=gemini).
//
// PROTOTYPE PLACEHOLDER (README §"What's prototype vs spec'd"):
//   Written to the same interface as the Claude provider but primarily untested
//   in dev. Exercise it under LLM_PROVIDER=gemini with a real GEMINI_API_KEY.
//   embed() uses text-embedding-004, which returns 768-dim vectors — matching
//   vector(768) in the schema, so no migration is needed when switching.

import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config.js';

let genAI;
function getClient() {
  if (!genAI) {
    if (!config.gemini.apiKey) {
      throw new Error('GEMINI_API_KEY is not set (required when LLM_PROVIDER=gemini).');
    }
    genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }
  return genAI;
}

export const geminiProvider = {
  name: 'gemini',

  async chat({ system, prompt, maxTokens = 1024, temperature = 0.2 }) {
    const model = getClient().getGenerativeModel({
      model: config.gemini.model,
      systemInstruction: system,
      generationConfig: { maxOutputTokens: maxTokens, temperature },
    });
    const res = await model.generateContent(prompt);
    return res.response.text().trim();
  },

  async embed(text) {
    const model = getClient().getGenerativeModel({ model: config.gemini.embedModel });
    const res = await model.embedContent(text);
    return res.embedding.values;
  },

  async embedMany(texts) {
    const model = getClient().getGenerativeModel({ model: config.gemini.embedModel });
    const out = [];
    for (const text of texts) {
      const res = await model.embedContent(text);
      out.push(res.embedding.values);
    }
    return out;
  },
};
