import React, { useMemo } from 'react';
import { CalendarCheck, Sprout, Clock } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatIN } from '../../config/i18n';

export function CropMaturityPage() {
  const { dataState, navigateTo } = usePrototype();
  const refDate = dataState.dashboardConfig?.referenceDate || '2026-12-02';
  const refMs = new Date(`${refDate}T00:00:00Z`).getTime();

  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const senByField = useMemo(() => Object.fromEntries(dataState.seniority.map((s) => [s.fieldId, s])), [dataState.seniority]);

  const rows = useMemo(() => {
    return dataState.cultivation.map((c) => {
      const fld = fieldMap[c.fieldId];
      const ageDays = Math.max(0, Math.round((refMs - new Date(`${c.plantedOn}T00:00:00Z`).getTime()) / 86400000));
      const eligible = c.expectedMaturityDate <= refDate;
      const sen = senByField[c.fieldId];
      return {
        id: c.id,
        fieldCode: fld?.code || '—',
        acres: fld?.acres || 0,
        farmerName: farmerMap[c.farmerId]?.name || '—',
        villageName: villageMap[fld?.villageId]?.name || '—',
        variety: c.variety,
        cropType: c.cropType,
        plantedOn: c.plantedOn,
        ageDays,
        expectedMaturityDate: c.expectedMaturityDate,
        eligibility: eligible ? 'Eligible' : 'Growing',
        seniorityRank: sen ? `#${sen.originalRank}` : 'No Agreement',
      };
    });
  }, [dataState.cultivation, fieldMap, farmerMap, villageMap, senByField, refDate, refMs]);

  const eligibleCount = rows.filter((r) => r.eligibility === 'Eligible').length;
  const eligibleAcres = Math.round(
    rows.filter((r) => r.eligibility === 'Eligible').reduce((s, r) => s + Number(r.acres || 0), 0) * 10
  ) / 10;

  const columns = [
    {
      key: 'fieldCode',
      label: 'Field & Farmer',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.fieldCode} · {r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.villageName} · {r.acres} ac</div>
        </div>
      ),
    },
    { key: 'variety', label: 'Variety', sortable: true },
    { key: 'cropType', label: 'Type', render: (r) => <StatusBadge status={r.cropType} /> },
    { key: 'plantedOn', label: 'Planted', sortable: true },
    { key: 'ageDays', label: 'Crop Age', sortable: true, render: (r) => `${r.ageDays} days` },
    { key: 'expectedMaturityDate', label: 'Permitted Harvest Date', sortable: true },
    { key: 'seniorityRank', label: 'Original Seniority' },
    { key: 'eligibility', label: 'Maturity Eligibility', render: (r) => <StatusBadge status={r.eligibility} /> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FIELD OPERATIONS · STEP 6 OF WORKFLOW"
        title="Crop Maturity Eligibility"
        subtitle={`Independent crop age & maturity check as of ${refDate}. Maturity eligibility does not alter original farmer seniority.`}
        actions={
          <button type="button" className="btn primary" onClick={() => navigateTo('field.seniority')}>
            Open Seniority Queue
          </button>
        }
      />

      <ComplianceBanner
        title="Maturity Eligibility is Independent of Seniority & Scheduling"
        description="Fields become eligible once crop age crosses the permitted harvest date. Harvesting before maturity requires a documented Early Harvest Exception."
        pillText="INDEPENDENT RULE #2"
      />

      <div className="kpi-grid">
        <KpiCard label="Total Cultivated Plots" value={formatIN(rows.length)} icon={Sprout} tone="green" footerLeft="Tracked plots" />
        <KpiCard label="Eligible Now" value={formatIN(eligibleCount)} icon={CalendarCheck} tone="green" footerLeft={`${eligibleAcres} eligible acres`} />
        <KpiCard label="Growing / Immature" value={formatIN(rows.length - eligibleCount)} icon={Clock} tone="amber" footerLeft="Blocked unless early exception" />
        <KpiCard label="Agreed & Eligible" value={formatIN(rows.filter((r) => r.eligibility === 'Eligible' && r.seniorityRank !== 'No Agreement').length)} icon={CalendarCheck} tone="blue" footerLeft="Ready for Seniority Queue" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search field, farmer, village, variety…"
          searchKeys={['fieldCode', 'farmerName', 'villageName', 'variety']}
          filters={[
            { key: 'eligibility', label: 'Eligibility', options: ['Eligible', 'Growing'] },
            { key: 'cropType', label: 'Crop Type', options: ['Plant', 'Ratoon-1', 'Ratoon-2'] },
          ]}
          pageSize={10}
        />
      </section>
    </div>
  );
}
