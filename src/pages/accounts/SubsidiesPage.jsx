import React, { useMemo, useState } from 'react';
import { Award, Plus, CheckCircle2 } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN, formatINR } from '../../config/i18n';

export function SubsidiesPage() {
  const { dataState, addRecord, updateStatus, addToast } = usePrototype();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    fieldId: '',
    category: 'Drip Irrigation',
    amount: '3500',
    status: 'Approved',
  });

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);

  const rows = useMemo(() => {
    return dataState.subsidies.map((s) => {
      const fld = fieldMap[s.fieldId];
      return {
        ...s,
        farmerName: farmerMap[s.farmerId]?.name || '—',
        fieldCode: fld?.code || '—',
        villageName: villageMap[fld?.villageId]?.name || '—',
      };
    });
  }, [dataState.subsidies, farmerMap, fieldMap, villageMap]);

  const totalApproved = rows.filter((r) => r.status === 'Approved').reduce((s, r) => s + Number(r.amount || 0), 0);

  const openCreate = () => {
    setForm({
      fieldId: dataState.fields[0]?.id || '',
      category: 'Drip Irrigation',
      amount: '3500',
      status: 'Approved',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const fld = fieldMap[form.fieldId];
    if (!fld) return;
    const id = nextSequentialId(dataState.subsidies, 'SUB', 4);
    addRecord('subsidies', {
      id,
      farmerId: fld.farmerId,
      fieldId: fld.id,
      category: form.category,
      amount: Math.max(100, Number(form.amount) || 2500),
      sanctionedDate: dataState.dashboardConfig?.referenceDate || '2026-12-02',
      status: form.status,
      isDemo: true,
    });
    addToast(`Subsidy ${id} added for ${farmerMap[fld.farmerId]?.name}.`);
    setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Subsidy ID', sortable: true },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'fieldCode', label: 'Field', sortable: true },
    { key: 'villageName', label: 'Village', sortable: true },
    { key: 'category', label: 'Scheme / Category', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, render: (r) => <b>{formatINR(r.amount)}</b> },
    { key: 'sanctionedDate', label: 'Date', sortable: true },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Action',
      render: (r) =>
        r.status === 'Pending' ? (
          <button
            type="button"
            className="btn small secondary"
            onClick={() => {
              updateStatus('subsidies', r.id, 'Approved');
              addToast(`Subsidy ${r.id} approved.`);
            }}
          >
            <CheckCircle2 size={12} /> Approve
          </button>
        ) : (
          <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Sanctioned</span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="ACCOUNTS & PAYMENTS · INCENTIVES"
        title="Subsidies Management"
        subtitle="Drip irrigation, seed cane, bio-fertilizer, and transport incentives credited to farmer statements."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Grant Subsidy
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Subsidy Entries" value={formatIN(rows.length)} icon={Award} tone="green" footerLeft="Linked to fields" />
        <KpiCard label="Approved Subsidies" value={formatINR(totalApproved)} icon={Award} tone="green" footerLeft={`${rows.filter((r) => r.status === 'Approved').length} sanctioned`} />
        <KpiCard label="Pending Approval" value={formatIN(rows.filter((r) => r.status === 'Pending').length)} icon={Award} tone="amber" footerLeft="Awaiting review" />
        <KpiCard label="Categories" value="4" icon={Award} tone="blue" footerLeft="Drip, Seed, Bio, Transport" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search farmer, field, village, category…"
          searchKeys={['id', 'farmerName', 'fieldCode', 'villageName', 'category']}
          filters={[
            { key: 'category', label: 'Category', options: ['Drip Irrigation', 'Seed Cane Support', 'Bio-Fertilizer', 'Transport Incentive'] },
            { key: 'status', label: 'Status', options: ['Approved', 'Pending'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kicker="SUBSIDY GRANT"
        title="Add Farmer Subsidy (Demo)"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="sub-form" className="btn primary">Save Subsidy</button>
          </>
        }
      >
        <form id="sub-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Field & Farmer *</span>
            <SearchableSelect
              value={form.fieldId}
              onChange={(fieldId) => setForm({ ...form, fieldId })}
              options={dataState.fields.map((f) => ({
                value: f.id,
                label: `${f.code} · ${farmerMap[f.farmerId]?.name || ''}`,
                sublabel: villageMap[f.villageId]?.name || '',
              }))}
            />
          </div>
          <label className="form-field">
            Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="Drip Irrigation">Drip Irrigation</option>
              <option value="Seed Cane Support">Seed Cane Support</option>
              <option value="Bio-Fertilizer">Bio-Fertilizer</option>
              <option value="Transport Incentive">Transport Incentive</option>
            </select>
          </label>
          <label className="form-field">
            Amount (₹)
            <input type="number" min="100" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
