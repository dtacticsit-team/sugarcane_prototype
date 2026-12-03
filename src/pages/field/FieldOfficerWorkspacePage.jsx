import React, { useMemo, useState } from 'react';
import { Smartphone, MapPin, ClipboardPlus, ArrowRight, Sprout } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { KpiCard } from '../../components/ui/KpiCard';

export function FieldOfficerWorkspacePage() {
  const { dataState, activeRole, navigateTo, addToast } = usePrototype();
  const [selectedDivision, setSelectedDivision] = useState('ALL');

  const refDate = dataState.dashboardConfig?.referenceDate || '2026-12-02';
  const refMs = new Date(`${refDate}T00:00:00Z`).getTime();

  const farmerMap = useMemo(
    () => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])),
    [dataState.farmers]
  );
  const villageMap = useMemo(
    () => Object.fromEntries(dataState.villages.map((v) => [v.id, v])),
    [dataState.villages]
  );
  const cultByField = useMemo(
    () => Object.fromEntries(dataState.cultivation.map((c) => [c.fieldId, c])),
    [dataState.cultivation]
  );
  const hoByField = useMemo(
    () => Object.fromEntries(dataState.harvestOrders.map((h) => [h.fieldId, h])),
    [dataState.harvestOrders]
  );

  const cards = useMemo(() => {
    return dataState.fields
      .filter((fld) => selectedDivision === 'ALL' || fld.divisionId === selectedDivision)
      .slice(0, 12)
      .map((fld) => {
        const clt = cultByField[fld.id];
        const ho = hoByField[fld.id];
        const hasInspection = dataState.inspections.some((i) => i.fieldId === fld.id);
        const ageDays = clt?.plantedOn
          ? Math.max(0, Math.round((refMs - new Date(`${clt.plantedOn}T00:00:00Z`).getTime()) / 86400000))
          : 0;
        const eligible = clt ? clt.expectedMaturityDate <= refDate : false;
        return {
          ...fld,
          farmerName: farmerMap[fld.farmerId]?.name || '—',
          villageName: villageMap[fld.villageId]?.name || '—',
          variety: clt?.variety || '—',
          ageDays,
          eligible,
          hasInspection,
          harvestStatus: ho?.status || (eligible ? 'Eligible' : 'Growing'),
        };
      });
  }, [dataState.fields, dataState.inspections, selectedDivision, cultByField, hoByField, farmerMap, villageMap, refDate, refMs]);

  const uninspectedCount = dataState.fields.filter(
    (f) => !dataState.inspections.some((i) => i.fieldId === f.id)
  ).length;

  return (
    <div>
      <PageHeader
        eyebrow={`MOBILE FIELD HUB · ${activeRole.division}`}
        title="Field Officer Workspace"
        subtitle="Touch-friendly beat cards for field visits, GPS inspections, maturity checks, and harvest request submissions."
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('field.inspections')}>
              <ClipboardPlus size={15} /> Log Inspection
            </button>
            <button type="button" className="btn primary" onClick={() => navigateTo('field.seniority')}>
              Seniority Queue <ArrowRight size={15} />
            </button>
          </>
        }
      />

      <ComplianceBanner
        title="Mobile-First Field Visit Mode"
        description="Field Officers can record inspections and submit harvest requests, but cannot override seniority rank or self-approve early harvest exceptions."
        pillText="FIELD BEAT VIEW"
      />

      <div className="kpi-grid">
        <KpiCard label="Registered Beat Fields" value={dataState.fields.length} icon={Sprout} tone="green" footerLeft="Pandavapura zone" />
        <KpiCard label="Inspections Pending" value={uninspectedCount} icon={Smartphone} tone="amber" footerLeft="Awaiting field visit" />
        <KpiCard label="Eligible for Harvest" value={dataState.seniority.filter((s) => s.maturityEligible).length} icon={Sprout} tone="green" footerLeft="Past maturity window" />
        <KpiCard label="Active Orders" value={dataState.harvestOrders.filter((h) => h.status === 'Scheduled').length} icon={MapPin} tone="blue" footerLeft="Scheduled by factory" />
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn small ${selectedDivision === 'ALL' ? 'primary' : 'secondary'}`}
          onClick={() => setSelectedDivision('ALL')}
        >
          All Divisions
        </button>
        {dataState.divisions.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`btn small ${selectedDivision === d.id ? 'primary' : 'secondary'}`}
            onClick={() => setSelectedDivision(d.id)}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="grid-3-col">
        {cards.map((c) => (
          <div key={c.id} className="panel" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand-primary)' }}>{c.code}</span>
              <StatusBadge status={c.eligible ? 'Eligible' : 'Growing'} />
            </div>
            <div>
              <h3 style={{ fontSize: 14 }}>{c.farmerName}</h3>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <MapPin size={12} /> {c.villageName} · {c.acres} acres · {c.variety}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, paddingTop: 8, borderTop: '1px solid var(--border-light)' }}>
              <span>Age: <b>{c.ageDays} d</b></span>
              <span>Inspection: <b>{c.hasInspection ? 'Recorded' : 'Pending'}</b></span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
              <button
                type="button"
                className="btn small secondary"
                style={{ flex: 1 }}
                onClick={() => navigateTo('field.inspections')}
              >
                Inspect
              </button>
              <button
                type="button"
                className="btn small primary"
                style={{ flex: 1 }}
                onClick={() => {
                  addToast(`Opened ${c.code} (${c.farmerName}) in Seniority Queue.`);
                  navigateTo('field.seniority');
                }}
              >
                Queue Status
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
