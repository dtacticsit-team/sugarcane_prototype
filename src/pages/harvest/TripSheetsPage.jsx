import React, { useMemo, useState } from 'react';
import { FileText, Plus, Truck, ArrowRight } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function TripSheetsPage({ mode = 'trips' }) {
  const { dataState, addRecord, addToast, navigateTo } = usePrototype();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    harvestOrderId: '',
    cuttingBatchId: '',
    vehicleId: '',
    issuedDate: dataState.dashboardConfig?.referenceDate || '2026-12-02',
  });

  const hoMap = useMemo(() => Object.fromEntries(dataState.harvestOrders.map((h) => [h.id, h])), [dataState.harvestOrders]);
  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const batchMap = useMemo(() => Object.fromEntries(dataState.cuttingBatches.map((b) => [b.id, b])), [dataState.cuttingBatches]);
  const vehicleMap = useMemo(() => Object.fromEntries(dataState.vehicles.map((v) => [v.id, v])), [dataState.vehicles]);
  const wbByTrip = useMemo(() => Object.fromEntries(dataState.weighments.map((w) => [w.tripSheetId, w])), [dataState.weighments]);

  const rows = useMemo(() => {
    return dataState.tripSheets.map((ts) => ({
      ...ts,
      orderNo: hoMap[ts.harvestOrderId]?.orderNo || ts.harvestOrderId,
      farmerName: farmerMap[ts.farmerId]?.name || '—',
      fieldCode: fieldMap[ts.fieldId]?.code || '—',
      villageName: villageMap[ts.villageId]?.name || '—',
      batchCode: batchMap[ts.cuttingBatchId]?.batchCode || '—',
      vehicleReg: vehicleMap[ts.vehicleId]?.regNo || '—',
      netTons: wbByTrip[ts.id]?.netWeightTons || 0,
    }));
  }, [dataState.tripSheets, hoMap, farmerMap, fieldMap, villageMap, batchMap, vehicleMap, wbByTrip]);

  const isHistory = mode === 'history';
  const displayedRows = isHistory ? rows.filter((r) => r.status === 'Completed' || r.netTons > 0) : rows;

  const openCreate = () => {
    const activeOrder = dataState.harvestOrders.find((h) => ['Scheduled', 'In Transit'].includes(h.status)) || dataState.harvestOrders[0];
    setForm({
      harvestOrderId: activeOrder?.id || '',
      cuttingBatchId: activeOrder?.cuttingBatchId || dataState.cuttingBatches[0]?.id || '',
      vehicleId: dataState.vehicles.find((v) => v.status === 'Active')?.id || dataState.vehicles[0]?.id || '',
      issuedDate: dataState.dashboardConfig?.referenceDate || '2026-12-02',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const ho = hoMap[form.harvestOrderId];
    if (!ho || !form.vehicleId || !form.cuttingBatchId) {
      addToast('Please select a Cutting Order, Cutting Batch, and Vehicle.', 'amber');
      return;
    }
    const id = nextSequentialId(dataState.tripSheets, 'TS', 4);
    const tripNo = `TS-26-${900 + dataState.tripSheets.length + 1}`;
    addRecord('tripSheets', {
      id,
      tripNo,
      harvestOrderId: ho.id,
      fieldId: ho.fieldId,
      farmerId: ho.farmerId,
      villageId: ho.villageId,
      cuttingBatchId: form.cuttingBatchId,
      vehicleId: form.vehicleId,
      issuedDate: form.issuedDate,
      status: 'In Transit',
      isDemo: true,
    });
    addToast(`Trip Sheet ${tripNo} generated. Now searchable in Security Gate Entry.`);
    setModalOpen(false);
  };

  const columns = [
    { key: 'tripNo', label: 'Trip Sheet No', sortable: true, render: (r) => <b>{r.tripNo}</b> },
    { key: 'orderNo', label: 'Cutting Order', sortable: true },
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
    { key: 'vehicleReg', label: 'Vehicle', sortable: true },
    { key: 'batchCode', label: 'Batch', sortable: true },
    { key: 'issuedDate', label: 'Issued Date', sortable: true },
    {
      key: 'netTons',
      label: 'Weighed Net',
      sortable: true,
      render: (r) => (r.netTons > 0 ? <b>{r.netTons} t</b> : '—'),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={isHistory ? 'HARVEST & TRANSPORT · TRANSIT ARCHIVE' : 'HARVEST & TRANSPORT · STEP 11 OF WORKFLOW'}
        title={isHistory ? 'Transport History' : 'Trip Sheet Generation'}
        subtitle={
          isHistory
            ? 'Historical field-to-factory transport movements linked to weighment net tonnage.'
            : 'Issue cane transport trip sheets from active Cutting Orders; immediately searchable at Security Gate Entry.'
        }
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('factory.gate')}>
              Security Gate Entry <ArrowRight size={15} />
            </button>
            {!isHistory && (
              <button type="button" className="btn primary" onClick={openCreate}>
                <Plus size={15} /> Generate Trip Sheet
              </button>
            )}
          </>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Trip Sheets" value={formatIN(rows.length)} icon={FileText} tone="green" footerLeft="Linked to cutting orders" />
        <KpiCard label="In Transit / At Gate" value={formatIN(rows.filter((r) => ['In Transit', 'At Gate', 'At Weighbridge'].includes(r.status)).length)} icon={Truck} tone="amber" footerLeft="Pending completion" />
        <KpiCard label="Completed Trips" value={formatIN(rows.filter((r) => r.status === 'Completed').length)} icon={FileText} tone="blue" footerLeft="Delivered & weighed" />
        <KpiCard label="Delivered Tonnage" value={`${Math.round(rows.reduce((s, r) => s + r.netTons, 0) * 10) / 10} t`} icon={Truck} tone="green" footerLeft="From weighbridge slips" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={displayedRows}
          searchPlaceholder="Search trip sheet, order, farmer, vehicle, village…"
          searchKeys={['tripNo', 'orderNo', 'farmerName', 'fieldCode', 'vehicleReg', 'villageName']}
          filters={[
            { key: 'status', label: 'Status', options: ['In Transit', 'At Gate', 'At Weighbridge', 'Completed', 'Issued'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kicker="TRIP SHEET GENERATION"
        title="Generate Field-to-Factory Trip Sheet (Demo)"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="trip-form" className="btn primary">Issue Trip Sheet</button>
          </>
        }
      >
        <form id="trip-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Cutting Order *</span>
            <SearchableSelect
              value={form.harvestOrderId}
              onChange={(harvestOrderId) => {
                const ho = hoMap[harvestOrderId];
                setForm((prev) => ({
                  ...prev,
                  harvestOrderId,
                  cuttingBatchId: ho?.cuttingBatchId || prev.cuttingBatchId,
                }));
              }}
              options={dataState.harvestOrders.map((h) => ({
                value: h.id,
                label: `${h.orderNo} · ${farmerMap[h.farmerId]?.name || ''}`,
                sublabel: `${fieldMap[h.fieldId]?.code || ''} · ${villageMap[h.villageId]?.name || ''} (${h.status})`,
              }))}
            />
          </div>
          <div className="form-field full">
            <span>Allocate Vehicle *</span>
            <SearchableSelect
              value={form.vehicleId}
              onChange={(vehicleId) => setForm({ ...form, vehicleId })}
              options={dataState.vehicles.filter((v) => v.status === 'Active').map((v) => ({
                value: v.id,
                label: `${v.regNo} (${v.vehicleType})`,
                sublabel: `${v.capacityTons} t · Driver: ${v.driverName}`,
              }))}
            />
          </div>
          <label className="form-field">
            Cutting Batch
            <select value={form.cuttingBatchId} onChange={(e) => setForm({ ...form, cuttingBatchId: e.target.value })}>
              {dataState.cuttingBatches.map((b) => (
                <option key={b.id} value={b.id}>{b.batchCode} · {b.mukadamName}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Issued Date
            <input type="date" required value={form.issuedDate} onChange={(e) => setForm({ ...form, issuedDate: e.target.value })} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
