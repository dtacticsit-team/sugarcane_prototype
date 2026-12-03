import React, { useMemo, useState } from 'react';
import { UserCheck, ArrowRightLeft } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { formatIN } from '../../config/i18n';

export function EmployeeAssignmentsPage() {
  const { dataState, updateRecord, addToast } = usePrototype();
  const [modalOpen, setModalOpen] = useState(false);
  const [targetFarmerId, setTargetFarmerId] = useState('');
  const [nextOfficerId, setNextOfficerId] = useState('');

  const divisionMap = useMemo(
    () => Object.fromEntries(dataState.divisions.map((d) => [d.id, d])),
    [dataState.divisions]
  );
  const villageMap = useMemo(
    () => Object.fromEntries(dataState.villages.map((v) => [v.id, v])),
    [dataState.villages]
  );

  const fieldStaff = useMemo(
    () => dataState.users.filter((u) => ['field_officer', 'cane_supervisor', 'division_incharge'].includes(u.roleId)),
    [dataState.users]
  );
  const fieldOfficers = useMemo(
    () => dataState.users.filter((u) => u.roleId === 'field_officer'),
    [dataState.users]
  );

  const staffRows = useMemo(() => {
    return fieldStaff.map((u) => {
      const assignedFarmers = dataState.farmers.filter((f) => f.officerId === u.id);
      const assignedFields = dataState.fields.filter((fld) =>
        assignedFarmers.some((af) => af.id === fld.farmerId)
      );
      const insCount = dataState.inspections.filter((i) => i.officerId === u.id).length;
      return {
        ...u,
        divisionName: divisionMap[u.divisionId]?.name || '—',
        farmerCount: assignedFarmers.length,
        fieldCount: assignedFields.length,
        inspectionCount: insCount,
      };
    });
  }, [fieldStaff, dataState.farmers, dataState.fields, dataState.inspections, divisionMap]);

  const openReassign = () => {
    const firstFarmer = dataState.farmers[0];
    setTargetFarmerId(firstFarmer?.id || '');
    setNextOfficerId(firstFarmer?.officerId || fieldOfficers[0]?.id || '');
    setModalOpen(true);
  };

  const handleReassign = (e) => {
    e.preventDefault();
    if (!targetFarmerId || !nextOfficerId) return;
    const farmer = dataState.farmers.find((f) => f.id === targetFarmerId);
    const officer = fieldOfficers.find((o) => o.id === nextOfficerId);
    updateRecord('farmers', targetFarmerId, { officerId: nextOfficerId });
    addToast(`Reassigned ${farmer?.name} to ${officer?.name}.`);
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.name}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.empCode} · {r.phone}</div>
        </div>
      ),
    },
    { key: 'roleLabel', label: 'Role', sortable: true, render: (r) => <StatusBadge status="Active" tone="blue" /> },
    { key: 'divisionName', label: 'Division', sortable: true },
    { key: 'farmerCount', label: 'Assigned Farmers', sortable: true },
    { key: 'fieldCount', label: 'Linked Plots', sortable: true },
    { key: 'inspectionCount', label: 'Inspections Done', sortable: true },
    { key: 'active', label: 'Status', render: (r) => <StatusBadge status={r.active ? 'Active' : 'Inactive'} /> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FIELD OPERATIONS · BEAT ALLOCATION"
        title="Employee Assignments"
        subtitle="Division Incharges, Cane Supervisors, and Field Officers mapped to Pandavapura villages and farmer beats."
        actions={
          <button type="button" className="btn primary" onClick={openReassign}>
            <ArrowRightLeft size={15} /> Reassign Farmer Beat
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Field & Division Staff" value={formatIN(staffRows.length)} icon={UserCheck} tone="green" footerLeft="Active officers & supervisors" />
        <KpiCard label="Field Officers" value={formatIN(fieldOfficers.length)} icon={UserCheck} tone="blue" footerLeft="Assigned to beats" />
        <KpiCard label="Farmers Covered" value={formatIN(dataState.farmers.length)} icon={UserCheck} tone="green" footerLeft="100% beat coverage" />
        <KpiCard label="Inspections Logged" value={formatIN(dataState.inspections.length)} icon={UserCheck} tone="amber" footerLeft="Linked to officer ID" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={staffRows}
          searchPlaceholder="Search employee name, code, division…"
          searchKeys={['name', 'empCode', 'roleLabel', 'divisionName']}
          filters={[
            { key: 'divisionName', label: 'Division', options: dataState.divisions.map((d) => d.name) },
            { key: 'roleLabel', label: 'Role', options: ['Division Incharge', 'Cane Supervisor', 'Field Officer'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kicker="BEAT REASSIGNMENT"
        title="Reassign Farmer to Field Officer"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="reassign-form" className="btn primary">Save Assignment</button>
          </>
        }
      >
        <form id="reassign-form" onSubmit={handleReassign} className="form-grid">
          <div className="form-field full">
            <span>Select Farmer</span>
            <SearchableSelect
              value={targetFarmerId}
              onChange={(id) => {
                setTargetFarmerId(id);
                const f = dataState.farmers.find((x) => x.id === id);
                if (f) setNextOfficerId(f.officerId);
              }}
              options={dataState.farmers.map((f) => ({
                value: f.id,
                label: `${f.name} (${f.id})`,
                sublabel: villageMap[f.villageId]?.name || '',
              }))}
            />
          </div>
          <div className="form-field full">
            <span>Assign Field Officer</span>
            <SearchableSelect
              value={nextOfficerId}
              onChange={setNextOfficerId}
              options={fieldOfficers.map((o) => ({
                value: o.id,
                label: o.name,
                sublabel: divisionMap[o.divisionId]?.name || '',
              }))}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
