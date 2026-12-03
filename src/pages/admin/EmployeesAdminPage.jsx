import React, { useMemo, useState } from 'react';
import { Users, Plus, Pencil, Power } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { ROLES } from '../../config/roles';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { nextSequentialId } from '../../utils/idGenerator';

export function EmployeesAdminPage() {
  const { dataState, addRecord, updateRecord, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    empCode: '',
    roleId: 'field_officer',
    divisionId: 'DIV-01',
    phone: '',
    email: '',
    active: true,
  });

  const divisionMap = useMemo(() => Object.fromEntries(dataState.divisions.map((d) => [d.id, d])), [dataState.divisions]);
  const rows = useMemo(
    () => dataState.users.map((u) => ({ ...u, divisionName: divisionMap[u.divisionId]?.name || '—' })),
    [dataState.users, divisionMap]
  );

  const openCreate = () => {
    setForm({
      name: '',
      empCode: `EMP-${101 + rows.length}`,
      roleId: 'field_officer',
      divisionId: 'DIV-01',
      phone: '',
      email: '',
      active: true,
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      name: row.name,
      empCode: row.empCode,
      roleId: row.roleId,
      divisionId: row.divisionId,
      phone: row.phone,
      email: row.email,
      active: row.active,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const roleObj = ROLES.find((r) => r.id === form.roleId);
    const payload = {
      name: form.name.trim(),
      empCode: form.empCode.trim(),
      roleId: form.roleId,
      roleLabel: roleObj?.label || 'Field Officer',
      divisionId: form.divisionId,
      phone: form.phone.trim(),
      email: form.email.trim(),
      active: Boolean(form.active),
    };
    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.users, 'USR', 3);
      addRecord('users', { id, ...payload, isDemo: true });
      addToast(`Employee ${payload.name} (${id}) added.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('users', selectedId, payload);
      addToast(`Updated employee ${payload.name}.`);
    }
    setModalMode(null);
  };

  const columns = [
    { key: 'empCode', label: 'Emp Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true, render: (r) => <b>{r.name}</b> },
    { key: 'roleLabel', label: 'Role', sortable: true },
    { key: 'divisionName', label: 'Division', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'active', label: 'Status', render: (r) => <StatusBadge status={r.active ? 'Active' : 'Inactive'} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button type="button" className="icon-btn" onClick={() => openEdit(r)}><Pencil size={15} /></button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              updateRecord('users', r.id, { active: !r.active });
              addToast(`${r.name} set ${!r.active ? 'Active' : 'Inactive'}.`);
            }}
          >
            <Power size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="ADMINISTRATION · EMPLOYEE MASTER"
        title="Employee Master"
        subtitle="Manage factory officers, supervisors, security, weighbridge, and accounts staff across Pandavapura divisions."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Add Employee
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Employees" value={rows.length} icon={Users} tone="green" footerLeft="All 10 roles" />
        <KpiCard label="Active Staff" value={rows.filter((r) => r.active).length} icon={Users} tone="blue" footerLeft="Currently active" />
        <KpiCard label="Field Officers" value={rows.filter((r) => r.roleId === 'field_officer').length} icon={Users} tone="green" footerLeft="Assigned to beats" />
        <KpiCard label="Divisions" value={dataState.divisions.length} icon={Users} tone="amber" footerLeft="Pandavapura Zone" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search employee name, code, role, division…"
          searchKeys={['empCode', 'name', 'roleLabel', 'divisionName']}
          filters={[{ key: 'divisionName', label: 'Division', options: dataState.divisions.map((d) => d.name) }]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        kicker="EMPLOYEE MASTER"
        title={modalMode === 'create' ? 'Add Employee (Demo)' : `Edit Employee · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="emp-form" className="btn primary">Save Employee</button>
          </>
        }
      >
        <form id="emp-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Full Name *
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="form-field">
            Employee Code *
            <input type="text" required value={form.empCode} onChange={(e) => setForm({ ...form, empCode: e.target.value })} />
          </label>
          <label className="form-field">
            Role
            <select value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })}>
              {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </label>
          <label className="form-field">
            Division
            <select value={form.divisionId} onChange={(e) => setForm({ ...form, divisionId: e.target.value })}>
              {dataState.divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className="form-field">
            Phone
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className="form-field">
            Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
