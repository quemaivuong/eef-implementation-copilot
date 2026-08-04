import React from 'react';
import { sourceName, SOURCE_FULL } from '../labels.js';

// Renders a source citation chip using the source's real name, or a "safe
// default" marker when the item fell back to a hardcoded verified default
// instead of a cited claim.
export default function Cite({ sourceLabel, fallbackUsed }) {
  if (fallbackUsed || !sourceLabel) {
    return <span className="cite cite--fallback" title="Verified safe default">Verified safe default</span>;
  }
  return (
    <span className="cite" title={SOURCE_FULL[sourceLabel] || sourceName(sourceLabel)}>
      {sourceName(sourceLabel)}
    </span>
  );
}
