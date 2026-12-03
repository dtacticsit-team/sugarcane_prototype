import React, { useMemo, useState } from 'react';
import { Wrench, Plus, CheckCircle2, Pencil } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function MaintenancePage() {
  const { dataState, addRecord, updateRecord, updateStatus, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    area: 'Mill House',
    assignedUserId: 'USR-003',
    scheduledDate: '2026-12-03',
    priority: 'Normal',
    status: 'Scheduled',
  });

  const userMap = useMemo(() => Object.fromEntries(dataState.users.map((u) => [u.id, u])), [dataState.users]);
  const rows = useMemo(
    () => dataState.maintenance.map((m) => ({ ...m, assignedName: userMap[m.assignedUserId]?.name || '—' })),
    [dataState.maintenance, userMap]
  );

  const openCreate = () => {
    setForm({
      title: '',
      area: 'Mill House',
      assignedUserId: 'USR-003',
      scheduledDate: '2026-12-03',
      priority: 'Normal',
      status: 'Scheduled',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      title: row.title,
      area: row.area,
      assignedUserId: row.assignedUserId,
      scheduledDate: row.scheduledDate,
      priority: row.priority,
      status: row.status,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.maintenance, 'MNT', 4);
      addRecord('maintenance', { id, ...form, title: form.title.trim(), isDemo: true });
      addToast(`Maintenance task ${id} scheduled.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('maintenance', selectedId, { ...form, title: form.title.trim() });
      addToast(`Updated maintenance task ${selectedId}.`);
    }
    setModalMode(null);
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Task', sortable: true, render: (r) => <b>{r.title}</b> },
    { key: 'area', label: 'Plant Area', sortable: true },
    { key: 'assignedName', label: 'Assigned To', sortable: true },
    { key: 'scheduledDate', label: 'Date', sortable: true },
    { key: 'priority', label: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(r)}><Pencil size={15} /></button>
          {r.status !== 'Completed' && (
            <button
              type="button"
              className="btn small secondary"
              onClick={() => {
                updateStatus('maintenance', r.id, 'Completed');
                addToast(`${r.id} marked Completed.`);
              }}
            >
              <CheckCircle2 size={12} /> Complete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FACTORY OPERATIONS · MILL UPTIME"
        title="Maintenance Planning"
        subtitle="Preventive maintenance schedules for Mill House, Weighbridge Load Cells, Cane Carrier, Gate Barriers, and Boilers."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Schedule Maintenance
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Tasks" value={formatIN(rows.length)} icon={Wrench} tone="green" footerLeft="Season plan" />
        <KpiCard label="Completed" value={formatIN(rows.filter((r) => r.status === 'Completed').length)} icon={CheckCircle2} tone="green" footerLeft="Verified done" />
        <KpiCard label="Scheduled" value={formatIN(rows.filter((r) => r.status === 'Scheduled').length)} icon={Wrench} tone="blue" footerLeft="Upcoming checks" />
        <KpiCard label="High Priority Pending" value={formatIN(rows.filter((r) => r.priority === 'High' && r.status !== 'Completed').length)} icon={Wrench} tone="red" footerLeft="Critical uptime items" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search task, area, assignee…"
          searchKeys={['id', 'title', 'area', 'assignedName']}
          filters={[
            { key: 'priority', label: 'Priority', options: ['High', 'Normal'] },
            { key: 'status', label: 'Status', options: ['Pending', 'Scheduled', 'Completed'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        kicker="MAINTENANCE PLANNING"
        title={modalMode === 'create' ? 'Schedule Maintenance (Demo)' : `Edit Maintenance · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="mnt-form" className="btn primary">Save Task</button>
          </>
        }
      >
        <form id="mnt-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field full">
            Task Description *
            <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Mill Roller #2 Alignment" />
          </label>
          <label className="form-field">
            Plant Area
            <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
              <option value="Mill House">Mill House</option>
              <option value="Weighbridge">Weighbridge</option>
              <option value="Cane Yard">Cane Yard</option>
              <option value="Boiler House">Boiler House</option>
              <option value="Main Gate">Main Gate</option>
            </select>
          </label>
          <label className="form-field">
            Assigned Engineer
            <select value={form.assignedUserId} onChange={(e) => setForm({ ...form, assignedUserId: e.target.value })}>
              {dataState.users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.roleLabel})</option>)}
            </select>
          </label>
          <label className="form-field">
            Scheduled Date
            <input type="date" required value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} />
          </label>
          <label className="form-field">
            Priority
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
            </select>
          </label>
        </form>
      </Modal>
    </div>
  );
}
