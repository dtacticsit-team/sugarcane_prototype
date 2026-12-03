import React, { useMemo, useState } from 'react';
import { Users, UserPlus, Sprout, Scale, Eye, Pencil, Power } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN, formatINR } from '../../config/i18n';

const EMPTY_FORM = {
  name: '',
  phone: '',
  villageId: '',
  divisionId: '',
  officerId: '',
  bankAccountMasked: '',
  status: 'Active',
};

export function FarmersPage() {
  const {
    dataState,
    addRecord,
    updateRecord,
    updateStatus,
    addToast,
    setConfirmState,
    getFarmerSummaryById,
    navigateTo,
  } = usePrototype();

  const [modalMode, setModalMode] = useState(null); // null | 'create' | 'edit' | 'view'
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const villageMap = useMemo(
    () => Object.fromEntries(dataState.villages.map((v) => [v.id, v])),
    [dataState.villages]
  );
  const divisionMap = useMemo(
    () => Object.fromEntries(dataState.divisions.map((d) => [d.id, d])),
    [dataState.divisions]
  );
  const userMap = useMemo(
    () => Object.fromEntries(dataState.users.map((u) => [u.id, u])),
    [dataState.users]
  );

  const fieldOfficers = useMemo(
    () => dataState.users.filter((u) => u.roleId === 'field_officer'),
    [dataState.users]
  );

  const rows = useMemo(() => {
    const fieldsByFarmer = {};
    for (const fld of dataState.fields) {
      if (!fieldsByFarmer[fld.farmerId]) fieldsByFarmer[fld.farmerId] = { count: 0, acres: 0 };
      fieldsByFarmer[fld.farmerId].count += 1;
      fieldsByFarmer[fld.farmerId].acres += Number(fld.acres || 0);
    }
    const tonsByFarmer = {};
    for (const wb of dataState.weighments) {
      tonsByFarmer[wb.farmerId] = (tonsByFarmer[wb.farmerId] || 0) + Number(wb.netWeightTons || 0);
    }

    return dataState.farmers.map((f) => {
      const fStats = fieldsByFarmer[f.id] || { count: 0, acres: 0 };
      return {
        ...f,
        villageName: villageMap[f.villageId]?.name || '—',
        divisionName: divisionMap[f.divisionId]?.name || '—',
        officerName: userMap[f.officerId]?.name || '—',
        totalFields: fStats.count,
        totalAcres: Math.round(fStats.acres * 100) / 100,
        deliveredTons: Math.round((tonsByFarmer[f.id] || 0) * 100) / 100,
      };
    });
  }, [dataState.farmers, dataState.fields, dataState.weighments, villageMap, divisionMap, userMap]);

  const activeCount = rows.filter((r) => r.status === 'Active').length;
  const totalDelivered = Math.round(rows.reduce((s, r) => s + r.deliveredTons, 0) * 10) / 10;

  const openCreate = () => {
    const defaultVillage = dataState.villages[0];
    const defaultOfficer = fieldOfficers[0];
    setForm({
      ...EMPTY_FORM,
      villageId: defaultVillage?.id || '',
      divisionId: defaultVillage?.divisionId || '',
      officerId: defaultOfficer?.id || '',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      name: row.name,
      phone: row.phone,
      villageId: row.villageId,
      divisionId: row.divisionId,
      officerId: row.officerId,
      bankAccountMasked: row.bankAccountMasked || '',
      status: row.status,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.villageId || !form.officerId) {
      addToast('Please fill farmer name, village, and assigned officer.', 'amber');
      return;
    }
    const village = villageMap[form.villageId];
    const divisionId = village?.divisionId || form.divisionId || 'DIV-01';

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.farmers, 'FRM', 4);
      const code = `F${id.replace('FRM-', '')}`;
      addRecord('farmers', {
        id,
        code,
        name: form.name.trim(),
        phone: form.phone.trim(),
        villageId: form.villageId,
        divisionId,
        officerId: form.officerId,
        bankAccountMasked: form.bankAccountMasked.trim() || 'XXXX0000',
        status: form.status,
        registeredAt: new Date().toISOString().slice(0, 10),
        isDemo: true,
      });
      addToast(`Farmer ${form.name.trim()} (${id}) registered. Available immediately in Field Master.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('farmers', selectedId, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        villageId: form.villageId,
        divisionId,
        officerId: form.officerId,
        bankAccountMasked: form.bankAccountMasked.trim() || 'XXXX0000',
        status: form.status,
      });
      addToast(`Updated farmer ${form.name.trim()}.`);
    }
    setModalMode(null);
  };

  const toggleStatus = (row) => {
    const next = row.status === 'Active' ? 'Inactive' : 'Active';
    setConfirmState({
      kicker: 'FARMER STATUS',
      title: `Mark ${row.name} as ${next}?`,
      message: `This updates ${row.name} (${row.code}) in the shared prototype state.`,
      confirmLabel: `Set ${next}`,
      onConfirm: () => {
        updateStatus('farmers', row.id, next);
        addToast(`${row.name} marked ${next}.`);
      },
    });
  };

  const detailSummary = selectedId && modalMode === 'view' ? getFarmerSummaryById(selectedId) : null;
  const detailFields = useMemo(
    () => (selectedId ? dataState.fields.filter((f) => f.farmerId === selectedId) : []),
    [dataState.fields, selectedId]
  );

  const columns = [
    {
      key: 'name',
      label: 'Farmer',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.name}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {r.id} · Code {r.code}
          </div>
        </div>
      ),
    },
    { key: 'villageName', label: 'Village', sortable: true },
    { key: 'divisionName', label: 'Division', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'totalFields', label: 'Fields', sortable: true },
    {
      key: 'totalAcres',
      label: 'Acres',
      sortable: true,
      render: (r) => `${r.totalAcres.toFixed(1)} ac`,
    },
    {
      key: 'deliveredTons',
      label: 'Delivered',
      sortable: true,
      render: (r) => (r.deliveredTons > 0 ? <b>{r.deliveredTons} t</b> : '—'),
    },
    { key: 'officerName', label: 'Field Officer', sortable: true },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="icon-btn"
            title="View farmer profile"
            onClick={() => {
              setSelectedId(r.id);
              setModalMode('view');
            }}
          >
            <Eye size={15} />
          </button>
          <button type="button" className="icon-btn" title="Edit farmer" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title={r.status === 'Active' ? 'Deactivate' : 'Activate'}
            onClick={() => toggleStatus(r)}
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
        eyebrow="CANE MANAGEMENT · STEP 1 OF WORKFLOW"
        title="Farmer Master"
        subtitle="Central farmer directory linked to Pandavapura villages, registered plots, agreements, weighments, and payments."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <UserPlus size={15} /> Register Farmer
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Farmers" value={formatIN(rows.length)} icon={Users} tone="green" footerLeft="Demo Master" />
        <KpiCard label="Active Farmers" value={formatIN(activeCount)} icon={Users} tone="blue" footerLeft={`${rows.length - activeCount} inactive`} />
        <KpiCard label="Linked Fields" value={formatIN(dataState.fields.length)} icon={Sprout} tone="green" footerLeft="Across 4 divisions" />
        <KpiCard label="Delivered Cane (Weighed)" value={`${formatIN(totalDelivered)} t`} icon={Scale} tone="amber" footerLeft="Sum of net weighments" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search farmer name, ID, village, phone…"
          searchKeys={['id', 'code', 'name', 'villageName', 'divisionName', 'phone', 'officerName']}
          filters={[
            { key: 'divisionName', label: 'Division', options: dataState.divisions.map((d) => d.name) },
            { key: 'status', label: 'Status', options: ['Active', 'Inactive'] },
          ]}
          pageSize={10}
          onRowClick={(r) => {
            setSelectedId(r.id);
            setModalMode('view');
          }}
        />
      </section>

      {/* Create / Edit Modal */}
      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        onClose={() => setModalMode(null)}
        kicker="FARMER MASTER"
        title={modalMode === 'create' ? 'Register New Farmer (Demo)' : `Edit Farmer · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="farmer-form" className="btn primary">
              {modalMode === 'create' ? 'Save Farmer' : 'Update Farmer'}
            </button>
          </>
        }
      >
        <form id="farmer-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Farmer Full Name *
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Maheshgowda K.N."
            />
          </label>
          <label className="form-field">
            Mobile Number *
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile"
            />
          </label>
          <div className="form-field full">
            <span>Village (Pandavapura) *</span>
            <SearchableSelect
              value={form.villageId}
              onChange={(villageId) => {
                const v = villageMap[villageId];
                setForm({ ...form, villageId, divisionId: v?.divisionId || form.divisionId });
              }}
              options={dataState.villages.map((v) => ({
                value: v.id,
                label: `${v.name} (${v.code})`,
                sublabel: `${divisionMap[v.divisionId]?.name || ''} · Hobli: ${v.hobli}`,
              }))}
              placeholder="Select village…"
            />
          </div>
          <div className="form-field full">
            <span>Assigned Field Officer *</span>
            <SearchableSelect
              value={form.officerId}
              onChange={(officerId) => setForm({ ...form, officerId })}
              options={fieldOfficers.map((o) => ({
                value: o.id,
                label: o.name,
                sublabel: `${divisionMap[o.divisionId]?.name || ''} · ${o.empCode}`,
              }))}
              placeholder="Select field officer…"
            />
          </div>
          <label className="form-field">
            Bank Account (Masked Demo)
            <input
              type="text"
              value={form.bankAccountMasked}
              onChange={(e) => setForm({ ...form, bankAccountMasked: e.target.value })}
              placeholder="e.g. XXXX4821"
            />
          </label>
          <label className="form-field">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </form>
      </Modal>

      {/* View Detail Modal */}
      <Modal
        open={modalMode === 'view' && Boolean(detailSummary)}
        onClose={() => setModalMode(null)}
        kicker={`FARMER PROFILE · ${detailSummary?.id}`}
        title={detailSummary?.name || 'Farmer Details'}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Close
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setModalMode(null);
                navigateTo('cane.fields');
              }}
            >
              Open Field Master
            </button>
          </>
        }
      >
        {detailSummary && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-3-col" style={{ marginBottom: 0 }}>
              <div className="target-card">
                <div className="target-card-head">Village & Division</div>
                <b style={{ fontSize: 13 }}>{detailSummary.villageName}</b>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{detailSummary.divisionName}</div>
              </div>
              <div className="target-card">
                <div className="target-card-head">Plots & Acreage</div>
                <b style={{ fontSize: 13 }}>{detailSummary.totalFields} field(s)</b>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{detailSummary.totalAcres} acres</div>
              </div>
              <div className="target-card">
                <div className="target-card-head">Delivered & Balance</div>
                <b style={{ fontSize: 13 }}>{detailSummary.totalDeliveredTons} t</b>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  Pending: {formatINR(detailSummary.pendingBalanceInr)}
                </div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                REGISTERED FIELDS ({detailFields.length})
              </div>
              {detailFields.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  No fields registered yet for this farmer.
                </div>
              ) : (
                detailFields.map((fld) => (
                  <div
                    key={fld.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      border: '1px solid var(--border-light)',
                      borderRadius: 7,
                      marginBottom: 6,
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <b>{fld.name}</b> ({fld.code})
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                        {fld.soilType} · {fld.irrigationType}
                      </div>
                    </div>
                    <b>{fld.acres} ac</b>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
