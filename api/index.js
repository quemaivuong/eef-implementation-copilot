// Vercel serverless entry for the API.
//
// vercel.json rewrites every `/api/*` request to this function. The Express app
// mounts its routes under `/api`, so we normalise `req.url` to guarantee it
// carries the `/api` prefix regardless of how the platform presents the path
// (locally, and across Vercel's rewrite behaviour). This lets the SAME Express
// app run both as a standalone server (`npm run dev`) and as a function here.
//
// Env vars (DATABASE_URL, LLM_PROVIDER, ANTHROPIC_API_KEY / GEMINI_API_KEY, …)
// come from the Vercel project settings — see README §"Deploy to Vercel".

import { createApp } from '../backend/src/app.js';

const app = createApp();

export default function handler(req, res) {
  if (req.url && !req.url.startsWith('/api')) {
    req.url = '/api' + (req.url.startsWith('/') ? '' : '/') + req.url;
  }
  return app(req, res);
}
