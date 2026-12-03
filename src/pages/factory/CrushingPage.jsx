import React, { useState } from 'react';
import { Factory, Plus, Clock, ArrowRight } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { Modal } from '../../components/ui/Modal';
import { formatIN, formatTons } from '../../config/i18n';

export function CrushingPage() {
  const { dataState, dashboardMetrics, recordCrushingShift, navigateTo } = usePrototype();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    date: dataState.dashboardConfig?.referenceDate || '2026-12-02',
    shift: 'Shift C (22:00–06:00)',
    crushedTons: '95',
    hoursRun: '7.5',
    sugarBagsProduced: '198',
    molassesTons: '3.9',
    bagasseTons: '27.5',
  });

  const totalWeeklyCrushed = dataState.crushing.reduce((s, c) => s + Number(c.crushedTons || 0), 0);
  const totalHours = dataState.crushing.reduce((s, c) => s + Number(c.hoursRun || 0), 0);

  const handleSave = (e) => {
    e.preventDefault();
    const ok = recordCrushingShift(form);
    if (ok) setModalOpen(false);
  };

  const columns = [
    { key: 'id', label: 'Log ID', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'shift', label: 'Shift', sortable: true, render: (r) => <b>{r.shift}</b> },
    { key: 'crushedTons', label: 'Cane Crushed (t)', sortable: true, render: (r) => <b style={{ color: 'var(--blue-text)' }}>{r.crushedTons} t</b> },
    { key: 'hoursRun', label: 'Mill Hours', sortable: true, render: (r) => `${r.hoursRun} hrs` },
    { key: 'sugarBagsProduced', label: 'Sample Sugar Bags', sortable: true },
    { key: 'molassesTons', label: 'Sample Molasses (t)', sortable: true },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FACTORY OPERATIONS · STEP 15 OF WORKFLOW"
        title="Daily Crushing Operations"
        subtitle="Shift-wise mill crushing logs. Strictly separated from Cane Received and directly deducts from Cane Yard Closing Stock."
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('factory.production')}>
              Production Entry <ArrowRight size={15} />
            </button>
            <button type="button" className="btn primary" onClick={() => setModalOpen(true)}>
              <Plus size={15} /> Log Shift Crushing
            </button>
          </>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Crushed Today" value={formatTons(dashboardMetrics.actualCrushedToday)} icon={Factory} tone="blue" footerLeft="Deducted from Cane Yard" />
        <KpiCard label="7-Day Total Crushed" value={formatTons(totalWeeklyCrushed)} icon={Factory} tone="green" footerLeft={`${dataState.crushing.length} shift logs`} />
        <KpiCard label="Total Mill Run Hours" value={`${totalHours.toFixed(1)} hrs`} icon={Clock} tone="green" footerLeft="7-day run time" />
        <KpiCard label="Current Yard Balance" value={formatTons(dashboardMetrics.caneYardBalance)} icon={Factory} tone="amber" footerLeft="Available cane stock" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={dataState.crushing}
          searchPlaceholder="Search log ID, date, shift…"
          searchKeys={['id', 'date', 'shift']}
          pageSize={10}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kicker="DAILY CRUSHING"
        title="Log Shift Cane Crushing (Demo)"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="crush-form" className="btn primary">Save Crushing Log</button>
          </>
        }
      >
        <form id="crush-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Date
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </label>
          <label className="form-field">
            Shift
            <select value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
              <option value="Shift A (06:00–14:00)">Shift A (06:00–14:00)</option>
              <option value="Shift B (14:00–22:00)">Shift B (14:00–22:00)</option>
              <option value="Shift C (22:00–06:00)">Shift C (22:00–06:00)</option>
            </select>
          </label>
          <label className="form-field">
            Cane Crushed (tons) *
            <input type="number" step="0.1" min="1" required value={form.crushedTons} onChange={(e) => setForm({ ...form, crushedTons: e.target.value })} />
          </label>
          <label className="form-field">
            Mill Run Hours
            <input type="number" step="0.1" min="0.5" max="8" value={form.hoursRun} onChange={(e) => setForm({ ...form, hoursRun: e.target.value })} />
          </label>
          <label className="form-field">
            Sample Sugar Bags (Manual Entry)
            <input type="number" min="0" value={form.sugarBagsProduced} onChange={(e) => setForm({ ...form, sugarBagsProduced: e.target.value })} />
          </label>
          <label className="form-field">
            Sample Molasses (tons)
            <input type="number" step="0.1" min="0" value={form.molassesTons} onChange={(e) => setForm({ ...form, molassesTons: e.target.value })} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
