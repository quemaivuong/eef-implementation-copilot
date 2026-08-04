import React, { useEffect, useState } from 'react';
import Stepper from './components/Stepper.jsx';
import Explore from './phases/Explore.jsx';
import Prepare from './phases/Prepare.jsx';
import Deliver from './phases/Deliver.jsx';
import Sustain from './phases/Sustain.jsx';

export default function App() {
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [provider, setProvider] = useState('');

  const [context, setContext] = useState({});
  const [session, setSession] = useState(null); // { sessionId, diagnostic, context }
  const [audit, setAudit] = useState(null);
  const [deliver, setDeliver] = useState(null);
  const [sustain, setSustain] = useState(null);

  useEffect(() => {
    api_health();
  }, []);

  async function api_health() {
    try {
      const res = await fetch('/api/health').then((r) => r.json());
      setProvider(res.provider);
    } catch {
      setProvider('');
    }
  }

  function goto(i) {
    setStep(i);
    setMaxReached((m) => Math.max(m, i));
  }

  const canPrepare = Boolean(session?.sessionId);

  return (
    <div className="app">
      <header className="masthead">
        <div>
          <h1>EdTech Implementation Co-Pilot</h1>
          <p className="subtitle">EEF School Implementation Process · Explore → Prepare → Deliver → Sustain</p>
        </div>
        {provider ? <span className="provider" title="Active LLM provider">provider: {provider}</span> : null}
      </header>

      <Stepper current={step} maxReached={maxReached} onJump={goto} />

      <main className="content">
        {step === 0 && (
          <Explore
            context={context}
            setContext={setContext}
            session={session}
            setSession={(s) => { setSession(s); if (s) setMaxReached((m) => Math.max(m, 1)); }}
            onContinue={() => goto(1)}
          />
        )}

        {step === 1 && (
          canPrepare ? (
            <Prepare session={session} audit={audit} setAudit={(a) => { setAudit(a); if (a) setMaxReached((m) => Math.max(m, 2)); }} onContinue={() => goto(2)} />
          ) : <NeedExplore onBack={() => goto(0)} />
        )}

        {step === 2 && (
          canPrepare ? (
            <Deliver session={session} deliver={deliver} setDeliver={(dv) => { setDeliver(dv); if (dv) setMaxReached((m) => Math.max(m, 3)); }} onContinue={() => goto(3)} />
          ) : <NeedExplore onBack={() => goto(0)} />
        )}

        {step === 3 && (
          canPrepare ? (
            <Sustain session={session} sustain={sustain} setSustain={setSustain} />
          ) : <NeedExplore onBack={() => goto(0)} />
        )}
      </main>

      <footer className="footer">
        <p>
          This tool audits the implementation decision and its mechanisms. It never
          recommends, names, or endorses a product. No pupil-level data is used.
        </p>
      </footer>
    </div>
  );
}

function NeedExplore({ onBack }) {
  return (
    <section>
      <p className="lede">Start with the Explore diagnostic first.</p>
      <button type="button" className="btn btn--primary" onClick={onBack}>← Back to Explore</button>
    </section>
  );
}
