import React from 'react';
import { MetricProgress } from './MetricProgress';

export function KpiCard({ label, value, icon: Icon, tone = 'green', hint, footerLeft, progressPct }) {
  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        {Icon && (
          <div className={`kpi-icon ${tone}`}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <div className="kpi-value">{value}</div>
      <div>
        {typeof progressPct === 'number' && (
          <MetricProgress value={progressPct} tone={progressPct >= 90 ? 'green' : 'amber'} />
        )}
        {(footerLeft || hint) && (
          <div className="kpi-footer" style={{ marginTop: typeof progressPct === 'number' ? 5 : 0 }}>
            <span>{footerLeft}</span>
            {hint && <span style={{ fontWeight: 600 }}>{hint}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
