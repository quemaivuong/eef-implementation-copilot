import React from 'react';

// A 0–3 score shown as an accessible meter.
export default function ScoreBar({ label, help, score, tone = 'construct' }) {
  const pct = (score / 3) * 100;
  return (
    <div className="scorebar">
      <div className="scorebar__head">
        <span className="scorebar__label">{label}</span>
        <span className="scorebar__value" aria-hidden="true">{score}/3</span>
      </div>
      <div
        className={`scorebar__track scorebar__track--${tone}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={score}
        aria-label={`${label}: ${score} out of 3`}
      >
        <div className="scorebar__fill" style={{ width: `${pct}%` }} />
      </div>
      {help ? <p className="scorebar__help">{help}</p> : null}
    </div>
  );
}
