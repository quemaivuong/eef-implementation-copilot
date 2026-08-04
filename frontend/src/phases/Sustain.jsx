import React, { useState } from 'react';
import { api } from '../api.js';
import { expandSources } from '../labels.js';

export default function Sustain({ session, sustain, setSustain }) {
  const [reflection, setReflection] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function share(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      setSustain(await api.sustain(session.sessionId, reflection));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="sustain-h">
      <h2 id="sustain-h">Sustain — a shared insight</h2>
      <p className="lede">
        Share a short reflection on where you got to. We synthesise the most
        similar reflections from other schools into one shared, higher-level
        insight — a Knowledge Building “rise-above”.
      </p>

      <form onSubmit={share} className="form" noValidate>
        <div className="form__row">
          <label htmlFor="f-reflection">Your reflection</label>
          <textarea id="f-reflection" rows={4} value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="What did you learn about this decision? What would you tell another leader?" />
        </div>
        {error ? <p className="error" role="alert">{error}</p> : null}
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Synthesising…' : 'Share reflection'}
        </button>
      </form>

      {sustain ? (
        <div className="panel" aria-live="polite">
          <h3>Shared “rise-above” insight</h3>
          <blockquote className="insight">{expandSources(sustain.insight)}</blockquote>
          <p className="muted">
            {sustain.contributingCount > 0
              ? `Synthesised with ${sustain.contributingCount} similar reflection${sustain.contributingCount === 1 ? '' : 's'} from other schools.`
              : 'This will grow richer as more schools contribute.'}
          </p>
          {sustain.contributors?.length ? (
            <p className="muted contributors">
              Drawing on reflections from:{' '}
              {sustain.contributors.map((c, i) => (
                <span key={i} className="cite">{c}</span>
              ))}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
