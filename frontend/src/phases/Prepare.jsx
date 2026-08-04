import React, { useState } from 'react';
import { api } from '../api.js';
import Cite from '../components/Cite.jsx';
import { CONSTRUCT_LABELS, expandSources } from '../labels.js';

export default function Prepare({ session, audit, setAudit, onContinue }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function build() {
    setBusy(true);
    setError('');
    try {
      setAudit(await api.prepare(session.sessionId));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="prepare-h">
      <h2 id="prepare-h">Prepare — the Implementation Audit</h2>
      <p className="lede">
        An evidence-cited action plan and a risk register. Every claim is
        retrieved from the source-labelled evidence base and passes an
        entailment check before it is shown.
      </p>

      {!audit ? (
        <>
          {error ? <p className="error" role="alert">{error}</p> : null}
          <button type="button" className="btn btn--primary" onClick={build} disabled={busy}>
            {busy ? 'Building audit…' : 'Build Implementation Audit'}
          </button>
        </>
      ) : (
        <div className="panel" aria-live="polite">
          <h3>Action plan</h3>
          <p className="muted">
            Ordered so your dominant construct
            {audit.dominantConstruct ? ` (${CONSTRUCT_LABELS[audit.dominantConstruct]})` : ''} leads.
          </p>
          <ol className="cards">
            {audit.actions.map((a) => (
              <li key={a.ord} className="card">
                <div className="card__meta">
                  <span className="tag">{CONSTRUCT_LABELS[a.construct] || a.construct}</span>
                  <Cite sourceLabel={a.sourceLabel} fallbackUsed={a.fallbackUsed} />
                </div>
                <p>{expandSources(a.content)}</p>
              </li>
            ))}
          </ol>

          <h3>Risk register</h3>
          {audit.risks.length ? (
            <ul className="cards">
              {audit.risks.map((r) => (
                <li key={r.ord} className="card card--risk">
                  <div className="card__meta">
                    <span className="tag tag--risk">{r.riskLabel}</span>
                    <Cite sourceLabel={r.sourceLabel} fallbackUsed={r.fallbackUsed} />
                  </div>
                  <p>{expandSources(r.content)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No risks were flagged strongly enough to enter the register.</p>
          )}

          <button type="button" className="btn btn--primary" onClick={onContinue}>
            Continue to Deliver →
          </button>
        </div>
      )}
    </section>
  );
}
