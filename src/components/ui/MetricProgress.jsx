import React from 'react';

export function MetricProgress({ value = 0, tone = 'green' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="progress-track" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      <div className={`progress-fill ${tone === 'amber' ? 'amber' : ''}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}
