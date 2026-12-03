import React, { useState } from 'react';
import {
  Scale,
  Factory,
  Warehouse,
  Users,
  Sprout,
  FileCheck2,
  ClipboardList,
  Clock,
  Truck,
  IndianRupee,
  SlidersHorizontal,
  ArrowUpRight,
  Activity,
  Calculator,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { usePrototype } from '../context/PrototypeContext';
import { PageHeader } from '../components/ui/PageHeader';
import { ComplianceBanner } from '../components/ui/ComplianceBanner';
import { KpiCard } from '../components/ui/KpiCard';
import { MetricProgress } from '../components/ui/MetricProgress';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { t, formatIN, formatTons, formatINR } from '../config/i18n';

export function DashboardPage() {
  const {
    lang,
    activeRole,
    dashboardMetrics,
    targets,
    updateTargets,
    caneFlow,
    divisions,
    queueSnapshot,
    activities,
    validationReport,
    navigateTo,
    addToast,
  } = usePrototype();

  const [targetModalOpen, setTargetModalOpen] = useState(false);
  const [draftTargets, setDraftTargets] = useState(targets);

  const openTargetModal = () => {
    setDraftTargets(targets);
    setTargetModalOpen(true);
  };

  const handleSaveTargets = (e) => {
    e.preventDefault();
    updateTargets({
      ...targets,
      dailyTargetTons: Math.max(100, Number(draftTargets.dailyTargetTons) || 4600),
      weeklyTargetTons: Math.max(700, Number(draftTargets.weeklyTargetTons) || 32200),
      monthlyTargetTons: Math.max(2800, Number(draftTargets.monthlyTargetTons) || 128800),
      defaultCuttingRatePerTon: Math.max(100, Number(draftTargets.defaultCuttingRatePerTon) || 450),
    });
    setTargetModalOpen(false);
  };

  const dailyPct = Math.round((dashboardMetrics.actualReceivedToday / dashboardMetrics.dailyTarget) * 1000) / 10;
  const weeklyPct = Math.round((dashboardMetrics.weeklyReceived / dashboardMetrics.weeklyTarget) * 1000) / 10;
  const monthlyPct = Math.round((dashboardMetrics.monthlyReceived / dashboardMetrics.monthlyTarget) * 1000) / 10;

  const queueColumns = [
    {
      key: 'seniorityRank',
      label: 'Seniority',
      sortable: true,
      render: (r) => <strong>#{r.seniorityRank}</strong>,
    },
    {
      key: 'farmerName',
      label: 'Farmer & Village',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {r.village} · {r.fieldCode} ({r.acres} ac)
          </div>
        </div>
      ),
    },
    {
      key: 'cropAgeDays',
      label: 'Crop Age',
      sortable: true,
      render: (r) => `${r.cropAgeDays} days`,
    },
    {
      key: 'maturityStatus',
      label: 'Maturity',
      render: (r) => <StatusBadge status={r.maturityStatus} />,
    },
    {
      key: 'scheduleStatus',
      label: 'Schedule Status',
      render: (r) => <StatusBadge status={r.scheduleStatus} />,
    },
    {
      key: 'netTons',
      label: 'Net Weight',
      sortable: true,
      render: (r) =>
        r.netTons > 0 ? (
          <span title={`Gross ${r.grossTons}t − Tare ${r.tareTons}t`}>
            <b>{r.netTons} t</b>
          </span>
        ) : (
          <span style={{ color: 'var(--text-subtle)' }}>Awaiting weighbridge</span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`${t('allSystemsGood', lang)} · Active View: ${activeRole.label}`}
        title="PSSK / MRN Pandavapura Operations Overview"
        subtitle="Phase 1 Management Control Tower — Live in-memory demonstration metrics derived from shared prototype state."
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('overview.workspace')}>
              Open {activeRole.label} Workspace
            </button>
            <button type="button" className="btn primary" onClick={openTargetModal}>
              <SlidersHorizontal size={15} /> {t('configureTargets', lang)}
            </button>
          </>
        }
      />

      <ComplianceBanner
        title="Prototype Simulation Mode & 23-Dataset Integrity Active"
        description={`Original farmer seniority, crop maturity, and scheduling stay independent. Cane Received and Cane Crushed are derived separately from JSON records (${validationReport.isValid ? '0 referential errors' : `${validationReport.errors.length} validation errors`}).`}
        pillText={validationReport.isValid ? '23 JSON FILES VALIDATED' : 'CHECK VALIDATION'}
      />

      {/* Configurable Target Attainment Row */}
      <div className="target-summary-bar">
        <div className="target-card">
          <div className="target-card-head">
            <span>{t('dailyTarget', lang)}</span>
            <span>{formatTons(dashboardMetrics.dailyTarget)}</span>
          </div>
          <div className="target-card-nums">
            <b>{formatTons(dashboardMetrics.actualReceivedToday)}</b>
            <span>{dailyPct}% received</span>
          </div>
          <MetricProgress value={dailyPct} tone={dailyPct >= 90 ? 'green' : 'amber'} />
        </div>

        <div className="target-card">
          <div className="target-card-head">
            <span>{t('weeklyTarget', lang)}</span>
            <span>{formatTons(dashboardMetrics.weeklyTarget)}</span>
          </div>
          <div className="target-card-nums">
            <b>{formatTons(dashboardMetrics.weeklyReceived)}</b>
            <span>{weeklyPct}% received</span>
          </div>
          <MetricProgress value={weeklyPct} tone={weeklyPct >= 90 ? 'green' : 'amber'} />
        </div>

        <div className="target-card">
          <div className="target-card-head">
            <span>{t('monthlyTarget', lang)}</span>
            <span>{formatTons(dashboardMetrics.monthlyTarget)}</span>
          </div>
          <div className="target-card-nums">
            <b>{formatTons(dashboardMetrics.monthlyReceived)}</b>
            <span>{monthlyPct}% received</span>
          </div>
          <MetricProgress value={monthlyPct} tone={monthlyPct >= 90 ? 'green' : 'amber'} />
        </div>
      </div>

      {/* Primary Operational KPIs */}
      <div className="kpi-grid kpi-grid-5">
        <KpiCard
          label={t('caneReceived', lang)}
          value={formatTons(dashboardMetrics.actualReceivedToday)}
          icon={Scale}
          tone="green"
          footerLeft="Today (Weighbridge Net)"
          hint={`7d: ${formatIN(dashboardMetrics.weeklyReceived)} t`}
        />
        <KpiCard
          label={t('caneCrushed', lang)}
          value={formatTons(dashboardMetrics.actualCrushedToday)}
          icon={Factory}
          tone="blue"
          footerLeft="Today (Mill Log)"
          hint={`7d: ${formatIN(dashboardMetrics.weeklyCrushed)} t`}
        />
        <KpiCard
          label={t('yardBalance', lang)}
          value={formatTons(dashboardMetrics.caneYardBalance)}
          icon={Warehouse}
          tone="amber"
          footerLeft={`Open ${formatIN(dashboardMetrics.openingYardToday)} + Rec − Crush`}
          hint="Closing Stock"
        />
        <KpiCard
          label={t('activeFarmers', lang)}
          value={formatIN(dashboardMetrics.activeFarmers)}
          icon={Users}
          tone="green"
          footerLeft={`${divisions.length} Divisions`}
          hint="Demo Master"
        />
        <KpiCard
          label={t('registeredFields', lang)}
          value={formatIN(dashboardMetrics.registeredFields)}
          icon={Sprout}
          tone="green"
          footerLeft={`${formatIN(dashboardMetrics.totalAcres)} total acres`}
        />
      </div>

      <div className="kpi-grid kpi-grid-5">
        <KpiCard
          label={t('agreementCoverage', lang)}
          value={`${dashboardMetrics.agreementCoveragePct}%`}
          icon={FileCheck2}
          tone="green"
          progressPct={dashboardMetrics.agreementCoveragePct}
          footerLeft={`${formatIN(dashboardMetrics.agreedAcres)} / ${formatIN(dashboardMetrics.totalAcres)} ac`}
        />
        <KpiCard
          label={t('harvestOrders', lang)}
          value={formatIN(dashboardMetrics.harvestOrdersOpen)}
          icon={ClipboardList}
          tone="blue"
          footerLeft="Active Cutting Orders"
        />
        <KpiCard
          label={t('pendingLoads', lang)}
          value={formatIN(dashboardMetrics.pendingLoads)}
          icon={Clock}
          tone="amber"
          footerLeft="In Transit / Yard Queue"
        />
        <KpiCard
          label={t('vehicleArrivals', lang)}
          value={formatIN(dashboardMetrics.vehicleArrivalsToday)}
          icon={Truck}
          tone="green"
          footerLeft="Gate Tokens Issued Today"
        />
        <KpiCard
          label={t('pendingPayments', lang)}
          value={formatINR(dashboardMetrics.pendingFarmerPaymentsInr)}
          icon={IndianRupee}
          tone="amber"
          footerLeft={`Cutting rate ₹${targets.defaultCuttingRatePerTon}/t (editable)`}
        />
      </div>

      {/* Charts Section */}
      <div className="grid-2-col">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Daily Cane Target vs Received vs Crushed (7 Days)</h2>
              <p>Cane Received (weighbridge net) tracked separately from Cane Crushed against daily target ({formatTons(dashboardMetrics.dailyTarget)})</p>
            </div>
          </div>
          <div className="panel-body" style={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={caneFlow} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf0eb" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#68756b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#68756b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="received" name="Cane Received (t)" fill="#246b45" radius={[4, 4, 0, 0]} />
                <Bar dataKey="crushed" name="Cane Crushed (t)" fill="#4b83b3" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="target" name="Daily Target (t)" stroke="#c77d2b" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Cane Yard Closing Stock Trend</h2>
              <p>Closing Stock = Opening Stock + Cane Received − Cane Crushed</p>
            </div>
          </div>
          <div className="panel-body" style={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={caneFlow} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf0eb" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#68756b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#68756b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="closingYard"
                  name="Yard Closing Balance (t)"
                  stroke="#246b45"
                  fill="#dcebdd"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Seniority Snapshot + Recent Activity */}
      <div className="grid-2-col">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Seniority Queue & Weighbridge Readiness (Demo)</h2>
              <p>Original seniority is never silently overwritten when early-harvest exceptions occur</p>
            </div>
            <button type="button" className="text-link" onClick={() => navigateTo('field.seniority')}>
              Seniority Module <ArrowUpRight size={13} />
            </button>
          </div>
          <DataTable
            columns={queueColumns}
            rows={queueSnapshot}
            searchPlaceholder="Filter farmer, village, field…"
            searchKeys={['farmerName', 'village', 'fieldCode', 'id']}
            filters={[
              { key: 'scheduleStatus', label: 'Status', options: ['Completed', 'Weighed', 'In Transit', 'Scheduled', 'Pending Approval', 'Early Request', 'Held'] },
            ]}
            pageSize={5}
            onRowClick={(row) =>
              addToast(`Selected ${row.farmerName} (${row.fieldCode}) · Seniority #${row.seniorityRank}`)
            }
          />
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Recent Operational Activities</h2>
              <p>Live in-memory audit & workflow events</p>
            </div>
            <Activity size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="activity-list">
            {activities.slice(0, 6).map((act) => (
              <div className="activity-row" key={act.id}>
                <div className={`activity-icon ${act.type === 'exception' ? 'amber' : ''}`}>
                  <Activity size={14} />
                </div>
                <div className="activity-copy">
                  <b>{act.title}</b>
                  <span>{act.detail}</span>
                  <span>By {act.actor}</span>
                </div>
                <span className="activity-time">{act.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Configurable Targets Modal */}
      <Modal
        open={targetModalOpen}
        onClose={() => setTargetModalOpen(false)}
        kicker="PROTOTYPE CONFIGURATION"
        title="Configure Cane Targets & Demo Rates"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setTargetModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="target-config-form" className="btn primary">
              Save Targets
            </button>
          </>
        }
      >
        <form id="target-config-form" onSubmit={handleSaveTargets} className="form-grid">
          <label className="form-field">
            Daily Cane Target (tons)
            <input
              type="number"
              min="100"
              step="50"
              required
              value={draftTargets.dailyTargetTons}
              onChange={(e) => setDraftTargets({ ...draftTargets, dailyTargetTons: e.target.value })}
            />
          </label>

          <label className="form-field">
            Weekly Cane Target (tons)
            <input
              type="number"
              min="700"
              step="100"
              required
              value={draftTargets.weeklyTargetTons}
              onChange={(e) => setDraftTargets({ ...draftTargets, weeklyTargetTons: e.target.value })}
            />
          </label>

          <label className="form-field">
            4-Week Monthly Target (tons)
            <input
              type="number"
              min="2800"
              step="500"
              required
              value={draftTargets.monthlyTargetTons}
              onChange={(e) => setDraftTargets({ ...draftTargets, monthlyTargetTons: e.target.value })}
            />
          </label>

          <label className="form-field">
            Demo Cutting Rate (₹ / ton)
            <input
              type="number"
              min="100"
              step="10"
              required
              value={draftTargets.defaultCuttingRatePerTon}
              onChange={(e) =>
                setDraftTargets({ ...draftTargets, defaultCuttingRatePerTon: e.target.value })
              }
            />
            <small>Editable demonstration rate (default ₹450/t per spec).</small>
          </label>

          <div className="form-field full">
            <button
              type="button"
              className="btn secondary small"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                const daily = Number(draftTargets.dailyTargetTons) || 4600;
                setDraftTargets({
                  ...draftTargets,
                  weeklyTargetTons: daily * 7,
                  monthlyTargetTons: daily * 28,
                });
              }}
            >
              <Calculator size={13} /> Derive Weekly (×7) & 4-Week Monthly (×28) from Daily
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
