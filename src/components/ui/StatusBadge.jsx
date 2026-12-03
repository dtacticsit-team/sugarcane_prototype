import React from 'react';

const TONE_MAP = {
  eligible: 'green',
  mature: 'green',
  scheduled: 'green',
  completed: 'green',
  approved: 'green',
  weighed: 'green',
  active: 'green',
  paid: 'green',
  cleared: 'green',
  excellent: 'green',
  good: 'green',
  plant: 'green',
  'in transit': 'blue',
  dispatched: 'blue',
  issued: 'blue',
  'at weighbridge': 'blue',
  'ratoon-1': 'blue',
  normal: 'blue',
  pending: 'amber',
  'pending approval': 'amber',
  'waiting weighment': 'amber',
  'at gate': 'amber',
  'early request': 'amber',
  growing: 'amber',
  held: 'amber',
  immature: 'amber',
  fair: 'amber',
  'ratoon-2': 'amber',
  standby: 'amber',
  maintenance: 'amber',
  inactive: 'neutral',
  'no agreement': 'neutral',
  rejected: 'red',
  cancelled: 'red',
  overdue: 'red',
  blocked: 'red',
  poor: 'red',
  high: 'red',
};

export function StatusBadge({ status, tone }) {
  const key = (status || '').toLowerCase();
  const matched =
    tone ||
    TONE_MAP[key] ||
    (key.includes('immature') || key.includes('early') || key.includes('pending')
      ? 'amber'
      : key.includes('eligible') || key.includes('approved') || key.includes('complete')
      ? 'green'
      : 'neutral');

  return (
    <span className={`status-chip ${matched}`}>
      <span className="status-chip-dot" />
      {status || 'Unknown'}
    </span>
  );
}
