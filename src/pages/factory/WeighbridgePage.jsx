import React, { useMemo, useState } from 'react';
import { Scale, Plus, ArrowRight } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { computeWeighmentNet } from '../../utils/selectors';
import { formatIN } from '../../config/i18n';

export function WeighbridgePage() {
  const { dataState, recordWeighment, navigateTo } = usePrototype();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    gateEntryId: '',
    grossWeightTons: '24.5',
    tareWeightTons: '8.2',
    weighmentDate: dataState.dashboardConfig?.referenceDate || '2026-12-02',
    operatorId: 'USR-019',
  });

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const vehicleMap = useMemo(() => Object.fromEntries(dataState.vehicles.map((v) => [v.id, v])), [dataState.vehicles]);
  const geMap = useMemo(() => Object.fromEntries(dataState.gateEntries.map((g) => [g.id, g])), [dataState.gateEntries]);
  const tsMap = useMemo(() => Object.fromEntries(dataState.tripSheets.map((t) => [t.id, t])), [dataState.tripSheets]);
  const operators = useMemo(() => dataState.users.filter((u) => u.roleId === 'weighbridge_operator'), [dataState.users]);

  const pendingGates = useMemo(
    () => dataState.gateEntries.filter((g) => ['Waiting Weighment', 'At Gate'].includes(g.status)),
    [dataState.gateEntries]
  );

  const rows = useMemo(() => {
    return dataState.weighments.map((w) => ({
      ...w,
      tokenNo: geMap[w.gateEntryId]?.tokenNo || w.gateEntryId,
      tripNo: tsMap[w.tripSheetId]?.tripNo || w.tripSheetId,
      farmerName: farmerMap[w.farmerId]?.name || '—',
      fieldCode: fieldMap[w.fieldId]?.code || '—',
      villageName: villageMap[w.villageId]?.name || '—',
      vehicleReg: vehicleMap[w.vehicleId]?.regNo || '—',
    }));
  }, [dataState.weighments, geMap, tsMap, farmerMap, fieldMap, villageMap, vehicleMap]);

  const totalNetTons = Math.round(rows.reduce((s, r) => s + Number(r.netWeightTons || 0), 0) * 100) / 100;
  const previewNet = computeWeighmentNet(form.grossWeightTons, form.tareWeightTons);

  const openCreate = () => {
    const firstGate = pendingGates[0] || dataState.gateEntries[0];
    setForm({
      gateEntryId: firstGate?.id || '',
      grossWeightTons: '24.8',
      tareWeightTons: '8.2',
      weighmentDate: dataState.dashboardConfig?.referenceDate || '2026-12-02',
      operatorId: operators[0]?.id || 'USR-019',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const ok = recordWeighment(form);
    if (ok) setModalOpen(false);
  };

  const columns = [
    { key: 'slipNo', label: 'Weighment Slip', sortable: true, render: (r) => <b>{r.slipNo}</b> },
    { key: 'tokenNo', label: 'Gate Token', sortable: true },
    { key: 'vehicleReg', label: 'Vehicle', sortable: true },
    {
      key: 'farmerName',
      label: 'Farmer & Field',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.fieldCode} · {r.villageName}</div>
        </div>
      ),
    },
    { key: 'weighmentDate', label: 'Date', sortable: true },
    { key: 'grossWeightTons', label: 'Gross (t)', sortable: true },
    { key: 'tareWeightTons', label: 'Tare (t)', sortable: true },
    { key: 'netWeightTons', label: 'Net Cane (t)', sortable: true, render: (r) => <b style={{ color: 'var(--brand-primary)' }}>{r.netWeightTons} t</b> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FACTORY OPERATIONS · STEP 13 OF WORKFLOW"
        title="Weighbridge Operations"
        subtitle="Capture Gross and Tare weights (Net Weight = Gross − Tare). Automatically updates Cane Yard receipt stock and Farmer Payments."
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('factory.yard')}>
              Cane Yard Stock <ArrowRight size={15} />
            </button>
            <button type="button" className="btn primary" onClick={openCreate}>
              <Plus size={15} /> Record Weighment
            </button>
          </>
        }
      />

      <ComplianceBanner
        title="Formula Enforced: Net Weight = Gross Weight − Tare Weight"
        description="Recording a weighment automatically updates Gate Entry, Trip Sheet, Harvest Order, Cane Yard stock, and the farmer's Payment Statement."
        pillText={`${pendingGates.length} QUEUED AT GATE`}
      />

      <div className="kpi-grid">
        <KpiCard label="Total Weighment Slips" value={formatIN(rows.length)} icon={Scale} tone="green" footerLeft="Verified slips" />
        <KpiCard label="Total Net Cane Received" value={`${formatIN(totalNetTons)} t`} icon={Scale} tone="green" footerLeft="Sum of (Gross − Tare)" />
        <KpiCard label="Waiting Weighment" value={formatIN(pendingGates.length)} icon={Scale} tone="amber" footerLeft="Gate tokens queued" />
        <KpiCard label="Avg Net Load" value={`${rows.length ? (totalNetTons / rows.length).toFixed(1) : 0} t`} icon={Scale} tone="blue" footerLeft="Per vehicle trip" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search slip no, token, vehicle, farmer, village…"
          searchKeys={['slipNo', 'tokenNo', 'vehicleReg', 'farmerName', 'fieldCode', 'villageName']}
          pageSize={10}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kicker="WEIGHBRIDGE CAPTURE"
        title="Record Cane Weighment (Demo)"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="wb-form" className="btn primary">Post Weighment</button>
          </>
        }
      >
        <form id="wb-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Select Gate Entry *</span>
            <SearchableSelect
              value={form.gateEntryId}
              onChange={(gateEntryId) => setForm({ ...form, gateEntryId })}
              options={(pendingGates.length ? pendingGates : dataState.gateEntries).map((g) => {
                const ts = tsMap[g.tripSheetId];
                return {
                  value: g.id,
                  label: `${g.tokenNo} · ${vehicleMap[g.vehicleId]?.regNo || ''} (${g.status})`,
                  sublabel: `${farmerMap[ts?.farmerId]?.name || ''} · ${villageMap[ts?.villageId]?.name || ''}`,
                };
              })}
            />
          </div>
          <label className="form-field">
            Gross Weight (tons) *
            <input
              type="number"
              step="0.01"
              min="1"
              required
              value={form.grossWeightTons}
              onChange={(e) => setForm({ ...form, grossWeightTons: e.target.value })}
            />
          </label>
          <label className="form-field">
            Tare Weight (tons) *
            <input
              type="number"
              step="0.01"
              min="0.5"
              required
              value={form.tareWeightTons}
              onChange={(e) => setForm({ ...form, tareWeightTons: e.target.value })}
            />
          </label>
          <label className="form-field">
            Weighment Date
            <input type="date" required value={form.weighmentDate} onChange={(e) => setForm({ ...form, weighmentDate: e.target.value })} />
          </label>
          <label className="form-field">
            Operator
            <select value={form.operatorId} onChange={(e) => setForm({ ...form, operatorId: e.target.value })}>
              {operators.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
          <div className="form-field full">
            <div className="target-card">
              <div className="target-card-head">
                <span>Calculated Net Weight (Gross − Tare)</span>
                <StatusBadge status={previewNet > 0 ? 'Eligible' : 'Blocked'} />
              </div>
              <b style={{ fontSize: 18, color: previewNet > 0 ? 'var(--brand-primary)' : 'var(--red-text)' }}>
                {previewNet} tons
              </b>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
