import React, { useState } from 'react';
import { PackageCheck, Pencil } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { formatIN } from '../../config/i18n';

export function ProductionEntryPage() {
  const { dataState, updateRecord, addToast } = usePrototype();
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ sugarBagsProduced: '', molassesTons: '', bagasseTons: '' });

  const totalBags = dataState.crushing.reduce((s, c) => s + Number(c.sugarBagsProduced || 0), 0);
  const totalMolasses = Math.round(dataState.crushing.reduce((s, c) => s + Number(c.molassesTons || 0), 0) * 10) / 10;
  const totalBagasse = Math.round(dataState.crushing.reduce((s, c) => s + Number(c.bagasseTons || 0), 0) * 10) / 10;
  const totalCrushed = Math.round(dataState.crushing.reduce((s, c) => s + Number(c.crushedTons || 0), 0) * 10) / 10;

  const openEdit = (row) => {
    setSelected(row);
    setForm({
      sugarBagsProduced: String(row.sugarBagsProduced || 0),
      molassesTons: String(row.molassesTons || 0),
      bagasseTons: String(row.bagasseTons || 0),
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!selected) return;
    updateRecord('crushing', selected.id, {
      sugarBagsProduced: Number(form.sugarBagsProduced) || 0,
      molassesTons: Number(form.molassesTons) || 0,
      bagasseTons: Number(form.bagasseTons) || 0,
    });
    addToast(`Updated sample production figures for ${selected.date} ${selected.shift}.`);
    setSelected(null);
  };

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'shift', label: 'Shift', sortable: true },
    { key: 'crushedTons', label: 'Cane Crushed (t)', sortable: true },
    { key: 'sugarBagsProduced', label: 'Sugar Bags (Sample)', sortable: true, render: (r) => <b>{formatIN(r.sugarBagsProduced)} bags</b> },
    { key: 'molassesTons', label: 'Molasses (t)', sortable: true },
    { key: 'bagasseTons', label: 'Bagasse (t)', sortable: true },
    {
      key: 'actions',
      label: 'Edit Entry',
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
        eyebrow="FACTORY OPERATIONS · STEP 16 OF WORKFLOW"
        title="Production Entry (Sample Records)"
        subtitle="Shift-level sugar, molasses, and bagasse outputs recorded directly from sample production entries."
      />

      <ComplianceBanner
        variant="warning"
        title="No Invented Production Formulas"
        description="Per specification, outputs are entered as sample production figures until the PSSK / MRN factory production team confirms recovery formulas."
        pillText="MANUAL / SAMPLE ENTRIES"
      />

      <div className="kpi-grid">
        <KpiCard label="Sugar Bags Produced" value={`${formatIN(totalBags)}`} icon={PackageCheck} tone="green" footerLeft="7-day sample output" />
        <KpiCard label="Molasses Output" value={`${totalMolasses} t`} icon={PackageCheck} tone="amber" footerLeft="By-product sample" />
        <KpiCard label="Bagasse Output" value={`${totalBagasse} t`} icon={PackageCheck} tone="blue" footerLeft="Co-gen fuel sample" />
        <KpiCard label="Cane Crushed Basis" value={`${formatIN(totalCrushed)} t`} icon={PackageCheck} tone="green" footerLeft="Linked shift logs" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={dataState.crushing}
          searchPlaceholder="Search date or shift…"
          searchKeys={['date', 'shift', 'id']}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        kicker="PRODUCTION ENTRY"
        title={`Edit Sample Production · ${selected?.date} (${selected?.shift})`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setSelected(null)}>Cancel</button>
            <button type="submit" form="prod-form" className="btn primary">Save Production Entry</button>
          </>
        }
      >
        <form id="prod-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Sugar Bags Produced
            <input type="number" min="0" required value={form.sugarBagsProduced} onChange={(e) => setForm({ ...form, sugarBagsProduced: e.target.value })} />
          </label>
          <label className="form-field">
            Molasses (tons)
            <input type="number" step="0.1" min="0" required value={form.molassesTons} onChange={(e) => setForm({ ...form, molassesTons: e.target.value })} />
          </label>
          <label className="form-field full">
            Bagasse (tons)
            <input type="number" step="0.1" min="0" required value={form.bagasseTons} onChange={(e) => setForm({ ...form, bagasseTons: e.target.value })} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
