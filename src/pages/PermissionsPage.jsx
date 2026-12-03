import React from 'react';
import { Check, Minus, ShieldAlert } from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';
import { ROLES } from '../config/roles';
import { NAV_GROUPS } from '../config/navigation';
import { PageHeader } from '../components/ui/PageHeader';
import { ComplianceBanner } from '../components/ui/ComplianceBanner';
import { StatusBadge } from '../components/ui/StatusBadge';

export function PermissionsPage() {
  const { roleId, switchRole, targets, resetPrototypeState, setConfirmState } = usePrototype();

  return (
    <div>
      <PageHeader
        eyebrow="ADMINISTRATION · PHASE 1 FOUNDATION"
        title="Simulated Role Selection & Permission Matrix"
        subtitle="Compare how each of the 10 CANE360 roles accesses navigation groups, workflows, and approval controls."
        actions={
          <button
            type="button"
            className="btn secondary"
            onClick={() =>
              setConfirmState({
                kicker: 'PROTOTYPE RESET',
                title: 'Reset all prototype state?',
                message: 'Restores initial Phase 1 targets, notifications, and activity history.',
                confirmLabel: 'Reset State',
                onConfirm: resetPrototypeState,
              })
            }
          >
            Reset Demo State
          </button>
        }
      />

      <ComplianceBanner
        variant="warning"
        title="Frontend-Only Simulation — Not Production Security"
        description="Role switching is instantaneous for stakeholder walkthroughs. In production, access control must be enforced server-side."
        pillText="PROTOTYPE DEMO"
      />

      <div className="grid-3-col">
        {ROLES.map((r) => {
          const isCurrent = r.id === roleId;
          return (
            <div
              key={r.id}
              className="panel"
              style={{
                borderColor: isCurrent ? 'var(--brand-primary)' : undefined,
                boxShadow: isCurrent ? '0 0 0 2px #dcebdd' : undefined,
              }}
            >
              <div className="panel-head">
                <div>
                  <h2>{r.label}</h2>
                  <p>{r.actorName} · {r.division}</p>
                </div>
                <StatusBadge status={isCurrent ? 'Active' : 'Eligible'} tone={isCurrent ? 'green' : 'neutral'} />
              </div>
              <div className="panel-body">
                <p style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginBottom: 10 }}>
                  {r.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                    {r.allowedGroups.length} of {NAV_GROUPS.length} nav groups
                  </span>
                  <button
                    type="button"
                    className={`btn small ${isCurrent ? 'secondary' : 'primary'}`}
                    disabled={isCurrent}
                    onClick={() => switchRole(r.id)}
                  >
                    {isCurrent ? 'Active Role' : 'Switch to Role'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Navigation Group Access Matrix (Simulated)</h2>
            <p>Active Seniority Rule Mode: {targets.seniorityRuleMode} · Demo Cutting Rate: ₹{targets.defaultCuttingRatePerTon}/ton</p>
          </div>
          <ShieldAlert size={16} style={{ color: 'var(--amber-text)' }} />
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Role</th>
                {NAV_GROUPS.map((g) => (
                  <th key={g.id}>{g.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLES.map((r) => (
                <tr
                  key={r.id}
                  style={{ background: r.id === roleId ? '#f2f8f3' : undefined }}
                >
                  <td>
                    <b>{r.label}</b>
                  </td>
                  {NAV_GROUPS.map((g) => {
                    const allowed = r.allowedGroups.includes(g.id);
                    return (
                      <td key={g.id}>
                        {allowed ? (
                          <Check size={15} style={{ color: 'var(--brand-primary)' }} />
                        ) : (
                          <Minus size={14} style={{ color: 'var(--text-subtle)' }} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
