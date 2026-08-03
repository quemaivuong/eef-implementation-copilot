// Centralised, validated environment configuration.
// Loads backend/.env (see .env.example at the repo root for the template).

import 'dotenv/config';

function req(name) {
  const v = process.env[name];
  if (!v || v.trim() === '') {
    throw new Error(`Missing required env var ${name}. Copy .env.example to backend/.env and fill it in.`);
  }
  return v;
}

export const config = {
  port: Number(process.env.PORT || 3001),
  databaseUrl: process.env.DATABASE_URL || '',
  embedDim: Number(process.env.EMBED_DIM || 768),

  // 'claude' (local dev) | 'gemini' (production target). The ONLY place vendors
  // differ — business logic is vendor-neutral.
  provider: (process.env.LLM_PROVIDER || 'claude').toLowerCase(),

  claude: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: process.env.CLAUDE_MODEL || 'claude-opus-5',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    embedModel: process.env.GEMINI_EMBED_MODEL || 'text-embedding-004',
  },
};

// Fail fast for the things every run needs. Provider-key checks live in the
// provider modules so `npm run migrate` works before any key is set.
export function requireDatabase() {
  return req('DATABASE_URL');
}
