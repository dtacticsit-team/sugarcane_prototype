import React, { useMemo, useState } from 'react';
import { ClipboardList, Plus, Pencil, ArrowRight } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function CuttingOrdersPage() {
  const { dataState, addRecord, updateRecord, addToast, navigateTo } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    seniorityId: '',
    cuttingBatchId: '',
    scheduledDate: '2026-12-03',
    status: 'Scheduled',
  });

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const batchMap = useMemo(() => Object.fromEntries(dataState.cuttingBatches.map((b) => [b.id, b])), [dataState.cuttingBatches]);
  const senMap = useMemo(() => Object.fromEntries(dataState.seniority.map((s) => [s.id, s])), [dataState.seniority]);

  const rows = useMemo(() => {
    return dataState.harvestOrders.map((ho) => ({
      ...ho,
      originalRank: senMap[ho.seniorityId]?.originalRank || '—',
      farmerName: farmerMap[ho.farmerId]?.name || '—',
      fieldCode: fieldMap[ho.fieldId]?.code || '—',
      acres: fieldMap[ho.fieldId]?.acres || 0,
      villageName: villageMap[ho.villageId]?.name || '—',
      batchCode: ho.cuttingBatchId ? batchMap[ho.cuttingBatchId]?.batchCode : 'Unassigned',
    }));
  }, [dataState.harvestOrders, senMap, farmerMap, fieldMap, villageMap, batchMap]);

  const openCreate = () => {
    const nextSen =
      dataState.seniority.find(
        (s) => s.maturityEligible && !dataState.harvestOrders.some((h) => h.seniorityId === s.id)
      ) || dataState.seniority[0];
    setForm({
      seniorityId: nextSen?.id || '',
      cuttingBatchId: dataState.cuttingBatches[0]?.id || '',
      scheduledDate: '2026-12-03',
      status: 'Scheduled',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      seniorityId: row.seniorityId,
      cuttingBatchId: row.cuttingBatchId || '',
      scheduledDate: row.scheduledDate,
      status: row.status,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const sen = senMap[form.seniorityId];
    if (!sen) return;

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.harvestOrders, 'HO', 4);
      const orderNo = `HO-2026-${1000 + dataState.harvestOrders.length + 1}`;
      addRecord('harvestOrders', {
        id,
        orderNo,
        seniorityId: sen.id,
        fieldId: sen.fieldId,
        farmerId: sen.farmerId,
        villageId: sen.villageId,
        agreementId: sen.agreementId,
        cuttingBatchId: form.cuttingBatchId || null,
        scheduledDate: form.scheduledDate,
        status: form.status,
        earlyException: !sen.maturityEligible,
        priorityException: false,
        exceptionReason: '',
        approvedByUserId: 'USR-003',
        isDemo: true,
      });
      addToast(`Cutting Order ${orderNo} issued. Ready for Trip Sheet generation.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('harvestOrders', selectedId, {
        cuttingBatchId: form.cuttingBatchId || null,
        scheduledDate: form.scheduledDate,
        status: form.status,
      });
      addToast(`Cutting Order ${selectedId} updated.`);
    }
    setModalMode(null);
  };

  const columns = [
    { key: 'orderNo', label: 'Order No', sortable: true, render: (r) => <b>{r.orderNo}</b> },
    { key: 'originalRank', label: 'Seniority', sortable: true, render: (r) => `#${r.originalRank}` },
    {
      key: 'farmerName',
      label: 'Farmer & Field',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {r.fieldCode} · {r.villageName} ({r.acres} ac)
          </div>
        </div>
      ),
    },
    { key: 'batchCode', label: 'Cutting Batch', sortable: true },
    { key: 'scheduledDate', label: 'Scheduled Date', sortable: true },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <button type="button" className="icon-btn" onClick={() => openEdit(r)}>
          <Pencil size={15} />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="HARVEST & TRANSPORT · STEPS 8–9 OF WORKFLOW"
        title="Cutting Orders"
        subtitle="Authorized harvest orders linking Seniority Queue records to Cutting Batches and Trip Sheets."
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('harvest.trip_sheets')}>
              Trip Sheets <ArrowRight size={15} />
            </button>
            <button type="button" className="btn primary" onClick={openCreate}>
              <Plus size={15} /> Issue Cutting Order
            </button>
          </>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Cutting Orders" value={formatIN(rows.length)} icon={ClipboardList} tone="green" footerLeft="Season total" />
        <KpiCard label="Scheduled" value={formatIN(rows.filter((r) => r.status === 'Scheduled').length)} icon={ClipboardList} tone="blue" footerLeft="Ready for trip sheets" />
        <KpiCard label="In Transit / Weighed" value={formatIN(rows.filter((r) => ['In Transit', 'Weighed'].includes(r.status)).length)} icon={ClipboardList} tone="amber" footerLeft="Active mill supply" />
        <KpiCard label="Completed" value={formatIN(rows.filter((r) => r.status === 'Completed').length)} icon={ClipboardList} tone="green" footerLeft="Harvest finished" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search order no, farmer, field, village, batch…"
          searchKeys={['orderNo', 'farmerName', 'fieldCode', 'villageName', 'batchCode']}
          filters={[
            { key: 'status', label: 'Status', options: ['Scheduled', 'In Transit', 'Weighed', 'Completed', 'Pending Approval', 'Early Request', 'Held'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        kicker="CUTTING ORDER"
        title={modalMode === 'create' ? 'Issue Cutting Order (Demo)' : `Edit Order · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="order-form" className="btn primary">Save Order</button>
          </>
        }
      >
        <form id="order-form" onSubmit={handleSave} className="form-grid">
          {modalMode === 'create' && (
            <div className="form-field full">
              <span>Select Seniority Queue Entry *</span>
              <SearchableSelect
                value={form.seniorityId}
                onChange={(seniorityId) => setForm({ ...form, seniorityId })}
                options={dataState.seniority.map((s) => ({
                  value: s.id,
                  label: `#${s.originalRank} · ${farmerMap[s.farmerId]?.name || ''} (${fieldMap[s.fieldId]?.code || ''})`,
                  sublabel: `${villageMap[s.villageId]?.name || ''} · ${s.maturityEligible ? 'Eligible' : 'Immature'}`,
                }))}
              />
            </div>
          )}
          <label className="form-field">
            Cutting Batch
            <select value={form.cuttingBatchId} onChange={(e) => setForm({ ...form, cuttingBatchId: e.target.value })}>
              <option value="">Unassigned</option>
              {dataState.cuttingBatches.map((b) => (
                <option key={b.id} value={b.id}>{b.batchCode} ({b.mukadamName})</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Scheduled Date
            <input type="date" required value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
          </label>
          <label className="form-field full">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="Scheduled">Scheduled</option>
              <option value="In Transit">In Transit</option>
              <option value="Weighed">Weighed</option>
              <option value="Completed">Completed</option>
              <option value="Held">Held</option>
            </select>
          </label>
        </form>
      </Modal>
    </div>
  );
}
