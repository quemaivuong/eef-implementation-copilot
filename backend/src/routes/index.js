// API routes.

import { Router } from 'express';
import { config } from '../config.js';
import { runExplore } from '../services/explore.js';
import { runPrepare } from '../services/prepare.js';
import { runDeliver } from '../services/deliver.js';
import { runSustain } from '../services/sustain.js';

export const router = Router();

// Small async wrapper so thrown errors reach the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get('/health', (_req, res) => {
  res.json({ ok: true, provider: config.provider });
});

// Explore — diagnostic. Body: { phase, subject, cohort, outcome, considering }
router.post(
  '/explore',
  wrap(async (req, res) => {
    const c = req.body || {};
    const context = {
      phase: c.phase, subject: c.subject, cohort: c.cohort,
      outcome: c.outcome, considering: c.considering,
    };
    const result = await runExplore(context);
    if (!result.ok) return res.status(422).json({ error: result.reason });
    res.json(result);
  }),
);

// Prepare — Implementation Audit. Body: { sessionId }
router.post(
  '/prepare',
  wrap(async (req, res) => {
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    res.json(await runPrepare(sessionId));
  }),
);

// Deliver — low-workload first trial. Body: { sessionId }
router.post(
  '/deliver',
  wrap(async (req, res) => {
    const { sessionId } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    res.json(await runDeliver(sessionId));
  }),
);

// Sustain — shared "rise-above" insight. Body: { sessionId, reflection }
router.post(
  '/sustain',
  wrap(async (req, res) => {
    const { sessionId, reflection } = req.body || {};
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    const result = await runSustain(sessionId, reflection);
    if (!result.ok) return res.status(422).json({ error: result.reason });
    res.json(result);
  }),
);
