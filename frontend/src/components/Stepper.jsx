import React from 'react';
import { PHASES } from '../labels.js';

// Accessible progress indicator for the four EEF phases.
export default function Stepper({ current, maxReached, onJump }) {
  return (
    <nav aria-label="Implementation phases" className="stepper">
      <ol>
        {PHASES.map((label, i) => {
          const state = i === current ? 'current' : i < current ? 'done' : 'todo';
          const reachable = i <= maxReached;
          return (
            <li key={label} className={`step step--${state}`}>
              <button
                type="button"
                className="step__btn"
                aria-current={i === current ? 'step' : undefined}
                disabled={!reachable}
                onClick={() => reachable && onJump(i)}
              >
                <span className="step__num" aria-hidden="true">{i + 1}</span>
                <span className="step__label">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
