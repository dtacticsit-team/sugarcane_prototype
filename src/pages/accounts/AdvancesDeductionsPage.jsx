import React, { useMemo, useState } from 'react';
import { Wallet, Pencil } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { computePaymentStatement } from '../../utils/selectors';
import { formatINR } from '../../config/i18n';

export function AdvancesDeductionsPage({ mode = 'advances' }) {
  const { dataState, updateRecord, addToast } = usePrototype();
  const [selected, setSelected] = useState(null);
  const [value, setValue] = useState('0');

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);

  const rows = useMemo(() => {
    return dataState.payments.map((p) => ({
      ...p,
      farmerName: farmerMap[p.farmerId]?.name || '—',
      villageName: villageMap[p.villageId]?.name || '—',
      otherDeductions: Math.max(0, p.deductions - p.cuttingCharges),
    }));
  }, [dataState.payments, farmerMap, villageMap]);

  const isAdvances = mode === 'advances';
  const totalAdvances = rows.reduce((s, r) => s + r.advances, 0);
  const totalOtherDed = rows.reduce((s, r) => s + r.otherDeductions, 0);

  const openEdit = (row) => {
    setSelected(row);
    setValue(String(isAdvances ? row.advances : row.otherDeductions));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!selected) return;
    const nextAdvances = isAdvances ? Math.max(0, Number(value) || 0) : selected.advances;
    const nextOther = isAdvances ? selected.otherDeductions : Math.max(0, Number(value) || 0);
    const calc = computePaymentStatement({
      eligibleNetTons: selected.eligibleNetTons,
      caneRatePerTon: selected.caneRatePerTon,
      cuttingRatePerTon: selected.cuttingRatePerTon,
      advances: nextAdvances,
      otherDeductions: nextOther,
      applicableSubsidies: selected.applicableSubsidies,
    });
    updateRecord('payments', selected.id, { advances: nextAdvances, ...calc });
    addToast(`Updated ${isAdvances ? 'advance recovery' : 'deduction'} for ${selected.farmerName}.`);
    setSelected(null);
  };

  const columns = [
    { key: 'statementNo', label: 'Statement', sortable: true },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'villageName', label: 'Village', sortable: true },
    { key: 'grossPayable', label: 'Gross Payable', sortable: true, render: (r) => formatINR(r.grossPayable) },
    isAdvances
      ? { key: 'advances', label: 'Advance Recovery', sortable: true, render: (r) => <b>{formatINR(r.advances)}</b> }
      : { key: 'otherDeductions', label: 'Store / Transport Deductions', sortable: true, render: (r) => <b>{formatINR(r.otherDeductions)}</b> },
    { key: 'netPayable', label: 'Net Payable', sortable: true, render: (r) => formatINR(r.netPayable) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Adjust',
      render: (r) =>
        r.status === 'Pending' ? (
          <button type="button" className="icon-btn" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
        ) : (
          <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Settled</span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="ACCOUNTS & PAYMENTS · RECOVERIES"
        title={isAdvances ? 'Farmer Advances Ledger' : 'Deductions Ledger'}
        subtitle={
          isAdvances
            ? 'Crop/seedling advances recovered against pending farmer cane payment statements.'
            : 'Transport, store, and miscellaneous deductions reconciled with farmer statements.'
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Advances Tracked" value={formatINR(totalAdvances)} icon={Wallet} tone="amber" footerLeft="Across statements" />
        <KpiCard label="Other Deductions" value={formatINR(totalOtherDed)} icon={Wallet} tone="blue" footerLeft="Excluding cutting charges" />
        <KpiCard label="Statements with Advances" value={rows.filter((r) => r.advances > 0).length} icon={Wallet} tone="green" footerLeft="Active recoveries" />
        <KpiCard label="Pending Adjustments" value={rows.filter((r) => r.status === 'Pending').length} icon={Wallet} tone="green" footerLeft="Editable before payment" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search statement, farmer, village…"
          searchKeys={['statementNo', 'farmerName', 'villageName']}
          filters={[{ key: 'status', label: 'Status', options: ['Pending', 'Paid'] }]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        compact
        kicker={isAdvances ? 'ADJUST ADVANCE' : 'ADJUST DEDUCTION'}
        title={`${selected?.farmerName} · ${selected?.statementNo}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setSelected(null)}>Cancel</button>
            <button type="submit" form="adj-form" className="btn primary">Save & Recalculate</button>
          </>
        }
      >
        <form id="adj-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field full">
            {isAdvances ? 'Advance Recovery Amount (₹)' : 'Other Deductions Amount (₹)'}
            <input type="number" min="0" required value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
