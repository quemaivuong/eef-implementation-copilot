import React, { useState } from 'react';
import { api } from '../api.js';
import ScoreBar from '../components/ScoreBar.jsx';
import { CONSTRUCT_LABELS, CONSTRUCT_HELP, RISK_LABELS } from '../labels.js';

const PHASE_OPTIONS = ['Primary', 'Secondary', 'Post-16', 'All-through'];

export default function Explore({ context, setContext, session, setSession, onContinue }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setContext({ ...context, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.explore(context);
      setSession(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const d = session?.diagnostic;

  return (
    <section aria-labelledby="explore-h">
      <h2 id="explore-h">Explore — the diagnostic</h2>
      <p className="lede">
        Describe the implementation decision you are weighing. This audits the
        decision and its mechanisms — it never recommends a product.
      </p>

      <form onSubmit={submit} className="form" noValidate>
        <div className="form__row">
          <label htmlFor="f-phase">School phase</label>
          <select id="f-phase" value={context.phase || ''} onChange={set('phase')}>
            <option value="">Select…</option>
            {PHASE_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div className="form__row">
          <label htmlFor="f-subject">Subject or area</label>
          <input id="f-subject" type="text" value={context.subject || ''} onChange={set('subject')}
            placeholder="e.g. Key Stage 3 science" />
        </div>

        <div className="form__row">
          <label htmlFor="f-cohort">Cohort (need-pattern — no pupil data)</label>
          <input id="f-cohort" type="text" value={context.cohort || ''} onChange={set('cohort')}
            placeholder="e.g. a class with a wide prior-attainment spread" />
        </div>

        <div className="form__row">
          <label htmlFor="f-outcome">Intended outcome</label>
          <textarea id="f-outcome" rows={2} value={context.outcome || ''} onChange={set('outcome')}
            placeholder="What change in learning are you hoping to see?" />
        </div>

        <div className="form__row">
          <label htmlFor="f-considering">What you are considering</label>
          <textarea id="f-considering" rows={2} value={context.considering || ''} onChange={set('considering')}
            placeholder="Describe the AI approach you're weighing — the mechanism, not a product name." />
        </div>

        {error ? <p className="error" role="alert">{error}</p> : null}

        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Scoring…' : d ? 'Re-run diagnostic' : 'Run diagnostic'}
        </button>
      </form>

      {d ? (
        <div className="panel" aria-live="polite">
          <h3>Diagnostic</h3>

          <h4>Trust constructs</h4>
          <div className="grid">
            {Object.entries(d.constructs).map(([k, v]) => (
              <ScoreBar key={k} label={CONSTRUCT_LABELS[k]} help={CONSTRUCT_HELP[k]} score={v} tone="construct" />
            ))}
          </div>

          <h4>Implementation risks</h4>
          <div className="grid">
            {Object.entries(d.risks).map(([k, v]) => (
              <ScoreBar key={k} label={RISK_LABELS[k]} score={v} tone="risk" />
            ))}
          </div>

          {d.followups?.length ? (
            <>
              <h4>Questions to sharpen your thinking</h4>
              <ul className="followups">
                {d.followups.map((q, i) => <li key={i}>{q}</li>)}
              </ul>
            </>
          ) : null}

          <button type="button" className="btn btn--primary" onClick={onContinue}>
            Continue to Prepare →
          </button>
        </div>
      ) : null}
    </section>
  );
}
