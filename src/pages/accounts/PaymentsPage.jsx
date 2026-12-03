import React, { useMemo, useState } from 'react';
import { IndianRupee, CheckCircle2, Eye, Pencil, RefreshCw } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { computePaymentStatement } from '../../utils/selectors';
import { formatIN, formatINR } from '../../config/i18n';

export function PaymentsPage({ mode = 'statements' }) {
  const {
    dataState,
    updateRecord,
    updateStatus,
    recalculatePendingPayments,
    setConfirmState,
    addToast,
  } = usePrototype();

  const [selected, setSelected] = useState(null);
  const [modalMode, setModalMode] = useState(null); // 'view' | 'edit' | 'rates'
  const [caneRate, setCaneRate] = useState(String(dataState.dashboardConfig?.defaultCaneRatePerTon || 3150));
  const [cuttingRate, setCuttingRate] = useState(String(dataState.dashboardConfig?.defaultCuttingRatePerTon || 450));
  const [editForm, setEditForm] = useState({ advances: '0', otherDeductions: '0' });

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);

  const rows = useMemo(() => {
    return dataState.payments.map((p) => ({
      ...p,
      farmerName: farmerMap[p.farmerId]?.name || '—',
      villageName: villageMap[p.villageId]?.name || '—',
    }));
  }, [dataState.payments, farmerMap, villageMap]);

  const isHistory = mode === 'history';
  const displayedRows = isHistory ? rows.filter((r) => r.status === 'Paid') : rows;

  const totalPendingInr = rows.filter((r) => r.status === 'Pending').reduce((s, r) => s + r.netPayable, 0);
  const totalPaidInr = rows.filter((r) => r.status === 'Paid').reduce((s, r) => s + r.netPayable, 0);
  const totalNetTons = Math.round(rows.reduce((s, r) => s + Number(r.eligibleNetTons || 0), 0) * 10) / 10;

  const openEdit = (row) => {
    setSelected(row);
    setEditForm({
      advances: String(row.advances || 0),
      otherDeductions: String(Math.max(0, (row.deductions || 0) - (row.cuttingCharges || 0))),
    });
    setModalMode('edit');
  };

  const handleEditSave = (e) => {
    e.preventDefault();
    if (!selected) return;
    const calc = computePaymentStatement({
      eligibleNetTons: selected.eligibleNetTons,
      caneRatePerTon: selected.caneRatePerTon,
      cuttingRatePerTon: selected.cuttingRatePerTon,
      advances: Number(editForm.advances) || 0,
      otherDeductions: Number(editForm.otherDeductions) || 0,
      applicableSubsidies: selected.applicableSubsidies,
    });
    updateRecord('payments', selected.id, {
      advances: Number(editForm.advances) || 0,
      ...calc,
    });
    addToast(`Statement ${selected.statementNo} recalculated (Net ${formatINR(calc.netPayable)}).`);
    setModalMode(null);
  };

  const handleMarkPaid = (row) => {
    setConfirmState({
      kicker: 'SIMULATED DISBURSEMENT',
      title: `Mark ${row.statementNo} as Paid?`,
      message: `Farmer: ${row.farmerName} · Net Payable: ${formatINR(row.netPayable)}. (Prototype demo state only—no real bank transfer occurs.)`,
      confirmLabel: 'Mark Paid',
      onConfirm: () => {
        updateStatus('payments', row.id, 'Paid', {
          paidDate: dataState.dashboardConfig?.referenceDate || '2026-12-02',
        });
        addToast(`Statement ${row.statementNo} marked Paid.`);
      },
    });
  };

  const columns = [
    { key: 'statementNo', label: 'Statement No', sortable: true, render: (r) => <b>{r.statementNo}</b> },
    {
      key: 'farmerName',
      label: 'Farmer & Village',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.villageName}</div>
        </div>
      ),
    },
    { key: 'eligibleNetTons', label: 'Net Cane (t)', sortable: true, render: (r) => `${r.eligibleNetTons} t` },
    { key: 'grossPayable', label: 'Gross Payable', sortable: true, render: (r) => formatINR(r.grossPayable) },
    { key: 'deductions', label: 'Deductions', sortable: true, render: (r) => formatINR(r.deductions + r.advances) },
    { key: 'applicableSubsidies', label: 'Subsidies', sortable: true, render: (r) => formatINR(r.applicableSubsidies) },
    { key: 'netPayable', label: 'Net Payable', sortable: true, render: (r) => <b style={{ color: 'var(--brand-primary)' }}>{formatINR(r.netPayable)}</b> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="icon-btn" title="View statement" onClick={() => { setSelected(r); setModalMode('view'); }}>
            <Eye size={15} />
          </button>
          {r.status === 'Pending' && (
            <>
              <button type="button" className="icon-btn" title="Edit deductions/advances" onClick={() => openEdit(r)}>
                <Pencil size={15} />
              </button>
              <button type="button" className="btn small primary" onClick={() => handleMarkPaid(r)}>
                <CheckCircle2 size={12} /> Pay
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={isHistory ? 'ACCOUNTS & PAYMENTS · SETTLEMENTS' : 'ACCOUNTS & PAYMENTS · STEP 17 OF WORKFLOW'}
        title={isHistory ? 'Payment History' : 'Farmer Payment Statements'}
        subtitle={
          isHistory
            ? 'Settled farmer cane bills with disbursement dates (simulated demo ledger).'
            : 'Transparent payable calculation derived from Weighbridge Net Tons, configurable rates, advances, deductions, and subsidies.'
        }
        actions={
          !isHistory && (
            <button type="button" className="btn primary" onClick={() => setModalMode('rates')}>
              <RefreshCw size={15} /> Edit Demo Rates
            </button>
          )
        }
      />

      <ComplianceBanner
        title="Net Payable = (Net Tons × Cane Rate) − Advances − Deductions + Applicable Subsidies"
        description={`Current editable demo rates: Cane ₹${formatIN(dataState.dashboardConfig?.defaultCaneRatePerTon || 3150)}/t · Cutting ₹${dataState.dashboardConfig?.defaultCuttingRatePerTon || 450}/t.`}
        pillText="SIMULATED ACCOUNTS"
      />

      <div className="kpi-grid">
        <KpiCard label="Total Statements" value={formatIN(rows.length)} icon={IndianRupee} tone="green" footerLeft={`${formatIN(totalNetTons)} t weighed`} />
        <KpiCard label="Pending Farmer Payments" value={formatINR(totalPendingInr)} icon={IndianRupee} tone="amber" footerLeft={`${rows.filter((r) => r.status === 'Pending').length} pending`} />
        <KpiCard label="Disbursed (Demo Paid)" value={formatINR(totalPaidInr)} icon={CheckCircle2} tone="green" footerLeft={`${rows.filter((r) => r.status === 'Paid').length} settled`} />
        <KpiCard label="Active Cutting Rate" value={`₹${dataState.dashboardConfig?.defaultCuttingRatePerTon || 450}/t`} icon={IndianRupee} tone="blue" footerLeft="Editable demonstration rate" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={displayedRows}
          searchPlaceholder="Search statement no, farmer, village…"
          searchKeys={['statementNo', 'farmerName', 'villageName']}
          filters={!isHistory ? [{ key: 'status', label: 'Status', options: ['Pending', 'Paid'] }] : []}
          pageSize={10}
          onRowClick={(r) => { setSelected(r); setModalMode('view'); }}
        />
      </section>

      <Modal
        open={modalMode === 'rates'}
        onClose={() => setModalMode(null)}
        compact
        kicker="CONFIGURABLE RATES"
        title="Recalculate Pending Statements"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                recalculatePendingPayments(Number(caneRate) || 3150, Number(cuttingRate) || 450);
                setModalMode(null);
              }}
            >
              Recalculate Pending
            </button>
          </>
        }
      >
        <div className="form-grid">
          <label className="form-field full">
            Cane Base Rate (₹ / ton)
            <input type="number" min="500" value={caneRate} onChange={(e) => setCaneRate(e.target.value)} />
          </label>
          <label className="form-field full">
            Cutting Charge Rate (₹ / ton)
            <input type="number" min="50" value={cuttingRate} onChange={(e) => setCuttingRate(e.target.value)} />
            <small>₹450/t is an editable demonstration rate, not a fixed permanent rate.</small>
          </label>
        </div>
      </Modal>

      <Modal
        open={modalMode === 'edit' && Boolean(selected)}
        onClose={() => setModalMode(null)}
        compact
        kicker={`EDIT STATEMENT · ${selected?.statementNo}`}
        title={selected?.farmerName || 'Edit Statement'}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="pay-edit-form" className="btn primary">Recalculate & Save</button>
          </>
        }
      >
        <form id="pay-edit-form" onSubmit={handleEditSave} className="form-grid">
          <label className="form-field full">
            Advances Recovery (₹)
            <input type="number" min="0" value={editForm.advances} onChange={(e) => setEditForm({ ...editForm, advances: e.target.value })} />
          </label>
          <label className="form-field full">
            Other Deductions (Transport / Store ₹)
            <input type="number" min="0" value={editForm.otherDeductions} onChange={(e) => setEditForm({ ...editForm, otherDeductions: e.target.value })} />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(selected)}
        onClose={() => setModalMode(null)}
        compact
        kicker={`PAYMENT STATEMENT · ${selected?.statementNo}`}
        title={selected?.farmerName || 'Statement'}
        footer={<button type="button" className="btn primary" onClick={() => setModalMode(null)}>Close</button>}
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12.5 }}>
            <div><b>Village:</b> {selected.villageName}</div>
            <div><b>Eligible Net Cane:</b> {selected.eligibleNetTons} tons</div>
            <div><b>Gross Payable (@ ₹{selected.caneRatePerTon}/t):</b> {formatINR(selected.grossPayable)}</div>
            <div><b>Cutting Charges (@ ₹{selected.cuttingRatePerTon}/t):</b> −{formatINR(selected.cuttingCharges)}</div>
            <div><b>Other Deductions:</b> −{formatINR(Math.max(0, selected.deductions - selected.cuttingCharges))}</div>
            <div><b>Advances Recovered:</b> −{formatINR(selected.advances)}</div>
            <div><b>Applicable Subsidies:</b> +{formatINR(selected.applicableSubsidies)}</div>
            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 8, fontSize: 14 }}>
              <b>Net Payable:</b> <b style={{ color: 'var(--brand-primary)' }}>{formatINR(selected.netPayable)}</b>
            </div>
            <div><b>Status:</b> <StatusBadge status={selected.status} /> {selected.paidDate ? `(${selected.paidDate})` : ''}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
