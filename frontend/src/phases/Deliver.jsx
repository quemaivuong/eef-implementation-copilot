import React, { useState } from 'react';
import { api } from '../api.js';
import Cite from '../components/Cite.jsx';
import { expandSources } from '../labels.js';

export default function Deliver({ session, deliver, setDeliver, onContinue }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function build() {
    setBusy(true);
    setError('');
    try {
      setDeliver(await api.deliver(session.sessionId));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="deliver-h">
      <h2 id="deliver-h">Deliver — a low-workload first trial</h2>
      <p className="lede">
        A small trial you can run <em>before</em> committing — enough to judge
        the approach without a large upfront cost.
      </p>

      {!deliver ? (
        <>
          {error ? <p className="error" role="alert">{error}</p> : null}
          <button type="button" className="btn btn--primary" onClick={build} disabled={busy}>
            {busy ? 'Designing trial…' : 'Design first trial'}
          </button>
        </>
      ) : (
        <div className={`panel ${deliver.highlight ? 'panel--highlight' : ''}`} aria-live="polite">
          {deliver.highlight ? (
            <p className="badge">Highlighted: your procedural readiness (EEF) score is dominant — a clear first trial matters most for you.</p>
          ) : null}

          <div className="card">
            <div className="card__meta">
              <span className="tag">First trial</span>
              <Cite sourceLabel={deliver.design.sourceLabel} fallbackUsed={deliver.design.fallbackUsed} />
            </div>
            <p>{expandSources(deliver.design.summary)}</p>
            {deliver.design.steps?.length ? (
              <ol className="steps">
                {deliver.design.steps.map((s, i) => <li key={i}>{expandSources(s)}</li>)}
              </ol>
            ) : null}
          </div>

          <button type="button" className="btn btn--primary" onClick={onContinue}>
            Continue to Sustain →
          </button>
        </div>
      )}
    </section>
  );
}
