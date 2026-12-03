import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

export function ComplianceBanner({ title, description, pillText = 'RULES ENFORCED', variant = 'default', action }) {
  const Icon = variant === 'warning' ? AlertTriangle : ShieldCheck;
  return (
    <div className={`compliance-banner ${variant === 'warning' ? 'warning' : ''}`}>
      <div className="compliance-emblem">
        <Icon size={19} />
      </div>
      <div className="compliance-copy">
        <b>{title}</b>
        <span>{description}</span>
      </div>
      {action}
      {pillText && (
        <div className="compliance-pill">
          <span className="live-dot" />
          <span>{pillText}</span>
        </div>
      )}
    </div>
  );
}
