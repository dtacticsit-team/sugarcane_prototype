import React from 'react';
import { Sprout } from 'lucide-react';

export function EmptyState({ icon: Icon = Sprout, title = 'No records to show', description = 'Try clearing filters or adding a new demonstration record.', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={20} />
      </div>
      <b>{title}</b>
      <span>{description}</span>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}
