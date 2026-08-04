import React from 'react';

// Renders a source citation chip, or a "safe default" marker when the item
// fell back to a hardcoded verified default instead of a cited claim.
export default function Cite({ sourceLabel, fallbackUsed }) {
  if (fallbackUsed || !sourceLabel) {
    return <span className="cite cite--fallback" title="Verified safe default">Verified safe default</span>;
  }
  return <span className="cite">Source {sourceLabel}</span>;
}
