import React from 'react';
import {
  UserCheck,
  Smartphone,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';
import { PageHeader } from '../components/ui/PageHeader';
import { ComplianceBanner } from '../components/ui/ComplianceBanner';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatTons, formatINR } from '../config/i18n';

const ROLE_ACTIONS = {
  gm_cane: [
    { label: 'Review Early Harvest Exceptions', page: 'field.early_harvest', note: '3 pending GM/DGM sign-off' },
    { label: 'Inspect Crushing & Yard Balance', page: 'factory.crushing', note: 'Closing stock reconciled' },
    { label: 'Approve Payment Statements', page: 'accounts.statements', note: 'Cutting rate configurable' },
  ],
  dgm_cane: [
    { label: 'Division Target & Supply Reports', page: 'reports.divisions', note: '4 Mandya divisions active' },
    { label: 'Seniority Queue Governance', page: 'field.seniority', note: 'Original rank preserved' },
    { label: 'Early Harvest Approvals', page: 'field.early_harvest', note: 'Audit trail mandatory' },
  ],
  agm_cane: [
    { label: 'Issue Cutting Orders', page: 'harvest.orders', note: '64 active orders' },
    { label: 'Vehicle Fleet Allocation', page: 'harvest.vehicles', note: '28 loads pending' },
    { label: 'Field Inspection Review', page: 'field.inspections', note: 'Crop maturity checks' },
  ],
  division_incharge: [
    { label: 'Assign Field Officers', page: 'field.assignments', note: 'Village beat coverage' },
    { label: 'Verify Agreements & Cultivation', page: 'cane.agreements', note: '87.4% coverage' },
    { label: 'Division Harvest Planning', page: 'harvest.orders', note: 'Sync with seniority queue' },
  ],
  cane_supervisor: [
    { label: 'Cutting Batch Management', page: 'harvest.batches', note: 'Gang & labour allocation' },
    { label: 'Generate Trip Sheets', page: 'harvest.trip_sheets', note: 'Link cutting order + vehicle' },
    { label: 'Monitor Transport History', page: 'harvest.history', note: 'Active field dispatch' },
  ],
  field_officer: [
    { label: 'Register Farmer & Plot', page: 'cane.farmers', note: 'Mobile-friendly intake' },
    { label: 'Record Field Inspection (GPS/Photo)', page: 'field.inspections', note: 'Beat visit capture' },
    { label: 'Submit Harvest Request', page: 'field.seniority', note: 'Timestamped seniority queue' },
  ],
  security_officer: [
    { label: 'Security Gate Entry', page: 'factory.gate', note: 'Verify trip sheets at gate' },
    { label: 'Expected Vehicle Arrivals', page: 'harvest.trip_sheets', note: '184 arrivals logged today' },
  ],
  weighbridge_operator: [
    { label: 'Capture Weighment (Gross / Tare)', page: 'factory.weighbridge', note: 'Net = Gross − Tare' },
    { label: 'Cane Yard Receipt Stock', page: 'factory.yard', note: 'Updates closing yard balance' },
  ],
  accounts_staff: [
    { label: 'Farmer Payment Statements', page: 'accounts.statements', note: 'Linked to weighment net tons' },
    { label: 'Cutting Charges & Deductions', page: 'accounts.cutting_charges', note: 'Demo rate ₹450/t editable' },
    { label: 'Advances & Subsidies', page: 'accounts.subsidies', note: 'Reconciled ledger' },
  ],
  administrator: [
    { label: 'Role & Permission Matrix', page: 'admin.permissions', note: '10 simulated roles' },
    { label: 'Division & Village Masters', page: 'admin.masters', note: 'Pandavapura village list' },
    { label: 'System Configuration', page: 'admin.config', note: 'Targets & seniority rules' },
  ],
};

export function RoleWorkspacePage() {
  const { activeRole, dashboardMetrics, queueSnapshot, navigateTo, visibleNavGroups } = usePrototype();
  const quickActions = ROLE_ACTIONS[activeRole.id] || ROLE_ACTIONS.gm_cane;

  return (
    <div>
      <PageHeader
        eyebrow={`ROLE WORKSPACE · ${activeRole.division}`}
        title={`${activeRole.label} Workspace — ${activeRole.actorName}`}
        subtitle={activeRole.description}
        actions={
          <button type="button" className="btn secondary" onClick={() => navigateTo('admin.permissions')}>
            View 10-Role Permission Matrix
          </button>
        }
      />

      <ComplianceBanner
        variant="warning"
        title="Simulated Frontend Role Demonstration"
        description="Changing roles in the top bar dynamically filters navigation groups, home actions, and focus cards for management walkthroughs. This does not enforce real backend security."
        pillText={`ROLE: ${activeRole.shortLabel}`}
      />

      {activeRole.mobileFirst && (
        <div className="compliance-banner" style={{ marginBottom: 16 }}>
          <div className="compliance-emblem">
            <Smartphone size={18} />
          </div>
          <div className="compliance-copy">
            <b>Mobile-First Field Officer Mode</b>
            <span>Large touch targets and streamlined field visit cards for Pandavapura village beats.</span>
          </div>
        </div>
      )}

      <div className="kpi-grid">
        <KpiCard
          label="Accessible Navigation Groups"
          value={`${visibleNavGroups.length} / 8`}
          icon={UserCheck}
          tone="green"
          footerLeft="Role-filtered sidebar"
        />
        <KpiCard
          label="Today Cane Received"
          value={formatTons(dashboardMetrics.actualReceivedToday)}
          icon={ClipboardList}
          tone="green"
          footerLeft={`Target: ${formatTons(dashboardMetrics.dailyTarget)}`}
        />
        <KpiCard
          label="Cane Yard Closing Stock"
          value={formatTons(dashboardMetrics.caneYardBalance)}
          icon={ShieldAlert}
          tone="amber"
          footerLeft="Opening + Received − Crushed"
        />
        <KpiCard
          label="Pending Farmer Payments"
          value={formatINR(dashboardMetrics.pendingFarmerPaymentsInr)}
          icon={CheckCircle2}
          tone="blue"
          footerLeft="Demo accounts balance"
        />
      </div>

      <div className="grid-equal-2">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Primary Actions for {activeRole.label}</h2>
              <p>Jump directly to modules owned or frequently used by this role</p>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {quickActions.map((act) => (
              <button
                key={act.page}
                type="button"
                className="btn secondary"
                style={{
                  justifyContent: 'space-between',
                  minHeight: activeRole.mobileFirst ? 52 : 44,
                  padding: '10px 14px',
                  textAlign: 'left',
                }}
                onClick={() => navigateTo(act.page)}
              >
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{act.label}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 400 }}>{act.note}</div>
                </div>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Role Capabilities & Active Queue Preview</h2>
              <p>Demonstrated permissions & live sample records</p>
            </div>
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
              {activeRole.permissions.map((perm) => (
                <div key={perm} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <CheckCircle2 size={14} style={{ color: 'var(--brand-primary)', flexShrink: 0 }} />
                  <span>{perm}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
                LATEST QUEUE RECORDS (DEMO)
              </div>
              {queueSnapshot.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 0',
                    borderBottom: '1px solid #f2f4f1',
                    fontSize: 11.5,
                  }}
                >
                  <div>
                    <b>#{item.seniorityRank} {item.farmerName}</b>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {item.village} · {item.fieldCode}
                    </div>
                  </div>
                  <StatusBadge status={item.scheduleStatus} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
