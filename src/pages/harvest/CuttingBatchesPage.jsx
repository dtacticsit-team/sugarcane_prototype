import React, { useMemo, useState } from 'react';
import { Users, Plus, Pencil, Scissors } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function CuttingBatchesPage({ mode = 'batches' }) {
  const { dataState, addRecord, updateRecord, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    batchCode: '',
    divisionId: 'DIV-01',
    supervisorId: 'USR-008',
    mukadamName: '',
    workerCount: '18',
    dailyCapacityTons: '55',
    cuttingRatePerTon: String(dataState.dashboardConfig?.defaultCuttingRatePerTon || 450),
    status: 'Active',
  });

  const divisionMap = useMemo(() => Object.fromEntries(dataState.divisions.map((d) => [d.id, d])), [dataState.divisions]);
  const userMap = useMemo(() => Object.fromEntries(dataState.users.map((u) => [u.id, u])), [dataState.users]);
  const supervisors = useMemo(() => dataState.users.filter((u) => u.roleId === 'cane_supervisor'), [dataState.users]);

  const rows = useMemo(() => {
    return dataState.cuttingBatches.map((b) => ({
      ...b,
      divisionName: divisionMap[b.divisionId]?.name || '—',
      supervisorName: userMap[b.supervisorId]?.name || '—',
      activeOrders: dataState.harvestOrders.filter((h) => h.cuttingBatchId === b.id && h.status !== 'Completed').length,
      tripsCompleted: dataState.tripSheets.filter((t) => t.cuttingBatchId === b.id && t.status === 'Completed').length,
    }));
  }, [dataState.cuttingBatches, dataState.harvestOrders, dataState.tripSheets, divisionMap, userMap]);

  const totalWorkers = rows.reduce((s, r) => s + Number(r.workerCount || 0), 0);
  const totalCapacity = rows.filter((r) => r.status === 'Active').reduce((s, r) => s + Number(r.dailyCapacityTons || 0), 0);

  const openCreate = () => {
    setForm({
      batchCode: `GANG-${String(rows.length + 1).padStart(2, '0')}`,
      divisionId: dataState.divisions[0]?.id || 'DIV-01',
      supervisorId: supervisors[0]?.id || 'USR-008',
      mukadamName: '',
      workerCount: '18',
      dailyCapacityTons: '55',
      cuttingRatePerTon: String(dataState.dashboardConfig?.defaultCuttingRatePerTon || 450),
      status: 'Active',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      batchCode: row.batchCode,
      divisionId: row.divisionId,
      supervisorId: row.supervisorId,
      mukadamName: row.mukadamName,
      workerCount: String(row.workerCount),
      dailyCapacityTons: String(row.dailyCapacityTons),
      cuttingRatePerTon: String(row.cuttingRatePerTon),
      status: row.status,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.batchCode.trim() || !form.mukadamName.trim()) {
      addToast('Gang code and Mukadam name are required.', 'amber');
      return;
    }
    const payload = {
      batchCode: form.batchCode.trim(),
      divisionId: form.divisionId,
      supervisorId: form.supervisorId,
      mukadamName: form.mukadamName.trim(),
      workerCount: Math.max(1, Number(form.workerCount) || 16),
      dailyCapacityTons: Math.max(5, Number(form.dailyCapacityTons) || 45),
      cuttingRatePerTon: Math.max(100, Number(form.cuttingRatePerTon) || 450),
      status: form.status,
    };

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.cuttingBatches, 'BAT', 3);
      addRecord('cuttingBatches', { id, ...payload, isDemo: true });
      addToast(`Cutting batch ${payload.batchCode} (${id}) added.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('cuttingBatches', selectedId, payload);
      addToast(`Updated ${payload.batchCode}.`);
    }
    setModalMode(null);
  };

  const isLabour = mode === 'labour';

  const columns = isLabour
    ? [
        { key: 'mukadamName', label: 'Mukadam / Gang Leader', sortable: true, render: (r) => <b>{r.mukadamName}</b> },
        { key: 'batchCode', label: 'Gang Code', sortable: true },
        { key: 'workerCount', label: 'Labour Headcount', sortable: true, render: (r) => `${r.workerCount} workers` },
        { key: 'cuttingRatePerTon', label: 'Demo Rate / Ton', sortable: true, render: (r) => `₹${r.cuttingRatePerTon}/t` },
        { key: 'divisionName', label: 'Division', sortable: true },
        { key: 'supervisorName', label: 'Supervisor', sortable: true },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Edit',
          render: (r) => (
            <button type="button" className="icon-btn" onClick={() => openEdit(r)}><Pencil size={15} /></button>
          ),
        },
      ]
    : [
        { key: 'batchCode', label: 'Batch Code', sortable: true, render: (r) => <b>{r.batchCode}</b> },
        { key: 'mukadamName', label: 'Mukadam', sortable: true },
        { key: 'divisionName', label: 'Division', sortable: true },
        { key: 'supervisorName', label: 'Supervisor', sortable: true },
        { key: 'workerCount', label: 'Workers', sortable: true },
        { key: 'dailyCapacityTons', label: 'Daily Capacity', sortable: true, render: (r) => `${r.dailyCapacityTons} t/day` },
        { key: 'activeOrders', label: 'Active Orders', sortable: true },
        { key: 'tripsCompleted', label: 'Trips Done', sortable: true },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        {
          key: 'actions',
          label: 'Edit',
          render: (r) => (
            <button type="button" className="icon-btn" onClick={() => openEdit(r)}><Pencil size={15} /></button>
          ),
        },
      ];

  return (
    <div>
      <PageHeader
        eyebrow={isLabour ? 'HARVEST & TRANSPORT · GANG ROSTER' : 'HARVEST & TRANSPORT · STEP 10 OF WORKFLOW'}
        title={isLabour ? 'Labour & Mukadam Details' : 'Cutting Batch Management'}
        subtitle={
          isLabour
            ? 'Labour gang headcounts, mukadam leaders, and editable per-ton cutting rates (₹450/t demo default).'
            : 'Harvesting gangs assigned to cutting orders, supervisors, and divisions.'
        }
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> {isLabour ? 'Add Labour Gang' : 'New Cutting Batch'}
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Cutting Batches" value={formatIN(rows.length)} icon={Scissors} tone="green" footerLeft={`${rows.filter((r) => r.status === 'Active').length} active`} />
        <KpiCard label="Total Labour Workforce" value={formatIN(totalWorkers)} icon={Users} tone="blue" footerLeft="Registered cutters" />
        <KpiCard label="Daily Cutting Capacity" value={`${formatIN(totalCapacity)} t`} icon={Scissors} tone="green" footerLeft="Active gangs combined" />
        <KpiCard label="Demo Cutting Rate" value={`₹${dataState.dashboardConfig?.defaultCuttingRatePerTon || 450}/t`} icon={Users} tone="amber" footerLeft="Editable per batch" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search batch code, mukadam, division, supervisor…"
          searchKeys={['id', 'batchCode', 'mukadamName', 'divisionName', 'supervisorName']}
          filters={[
            { key: 'divisionName', label: 'Division', options: dataState.divisions.map((d) => d.name) },
            { key: 'status', label: 'Status', options: ['Active', 'Standby'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        kicker="CUTTING BATCH & LABOUR"
        title={modalMode === 'create' ? 'Add Cutting Batch (Demo)' : `Edit Batch · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="batch-form" className="btn primary">Save Batch</button>
          </>
        }
      >
        <form id="batch-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Batch / Gang Code *
            <input type="text" required value={form.batchCode} onChange={(e) => setForm({ ...form, batchCode: e.target.value })} />
          </label>
          <label className="form-field">
            Mukadam Name *
            <input type="text" required value={form.mukadamName} onChange={(e) => setForm({ ...form, mukadamName: e.target.value })} placeholder="e.g. Mukadam Kempegowda" />
          </label>
          <label className="form-field">
            Division
            <select value={form.divisionId} onChange={(e) => setForm({ ...form, divisionId: e.target.value })}>
              {dataState.divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className="form-field">
            Cane Supervisor
            <select value={form.supervisorId} onChange={(e) => setForm({ ...form, supervisorId: e.target.value })}>
              {supervisors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="form-field">
            Worker Count
            <input type="number" min="1" value={form.workerCount} onChange={(e) => setForm({ ...form, workerCount: e.target.value })} />
          </label>
          <label className="form-field">
            Daily Capacity (tons)
            <input type="number" min="5" value={form.dailyCapacityTons} onChange={(e) => setForm({ ...form, dailyCapacityTons: e.target.value })} />
          </label>
          <label className="form-field">
            Cutting Rate (₹ / ton)
            <input type="number" min="100" value={form.cuttingRatePerTon} onChange={(e) => setForm({ ...form, cuttingRatePerTon: e.target.value })} />
          </label>
          <label className="form-field">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="Active">Active</option>
              <option value="Standby">Standby</option>
            </select>
          </label>
        </form>
      </Modal>
    </div>
  );
}
