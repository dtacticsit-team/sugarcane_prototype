import React, { useMemo, useState } from 'react';
import { Scissors, RefreshCw } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatIN, formatINR } from '../../config/i18n';

export function CuttingChargesPage() {
  const { dataState, recalculatePendingPayments } = usePrototype();
  const [rate, setRate] = useState(String(dataState.dashboardConfig?.defaultCuttingRatePerTon || 450));

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);

  const rows = useMemo(() => {
    return dataState.payments.map((p) => ({
      ...p,
      farmerName: farmerMap[p.farmerId]?.name || '—',
      villageName: villageMap[p.villageId]?.name || '—',
    }));
  }, [dataState.payments, farmerMap, villageMap]);

  const totalCutting = rows.reduce((s, r) => s + Number(r.cuttingCharges || 0), 0);

  const columns = [
    { key: 'statementNo', label: 'Statement', sortable: true },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'villageName', label: 'Village', sortable: true },
    { key: 'eligibleNetTons', label: 'Net Tons', sortable: true, render: (r) => `${r.eligibleNetTons} t` },
    { key: 'cuttingRatePerTon', label: 'Applied Rate', sortable: true, render: (r) => `₹${r.cuttingRatePerTon}/t` },
    { key: 'cuttingCharges', label: 'Cutting Charge', sortable: true, render: (r) => <b>{formatINR(r.cuttingCharges)}</b> },
    { key: 'status', label: 'Statement Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="ACCOUNTS & PAYMENTS · HARVEST CHARGES"
        title="Cutting Charges"
        subtitle="Cutting charge deductions computed from delivered net tonnage and editable per-ton demonstration rates."
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="number"
              min="50"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              style={{ width: 90, height: 34, padding: '0 10px', border: '1px solid var(--border-input)', borderRadius: 7 }}
              aria-label="Editable cutting rate per ton"
            />
            <button
              type="button"
              className="btn primary"
              onClick={() =>
                recalculatePendingPayments(
                  dataState.dashboardConfig?.defaultCaneRatePerTon || 3150,
                  Number(rate) || 450
                )
              }
            >
              <RefreshCw size={14} /> Apply Rate to Pending
            </button>
          </div>
        }
      />

      <ComplianceBanner
        title="Editable Demonstration Rate (₹450/ton Reference)"
        description="₹450/ton is provided strictly as an editable demonstration rate; adjust above and apply to recalculate all pending statements."
        pillText="EDITABLE RATE"
      />

      <div className="kpi-grid">
        <KpiCard label="Total Cutting Charges" value={formatINR(totalCutting)} icon={Scissors} tone="amber" footerLeft="Across weighed statements" />
        <KpiCard label="Current Default Rate" value={`₹${dataState.dashboardConfig?.defaultCuttingRatePerTon || 450}/t`} icon={Scissors} tone="green" footerLeft="Configurable" />
        <KpiCard label="Active Cutting Gangs" value={formatIN(dataState.cuttingBatches.filter((b) => b.status === 'Active').length)} icon={Scissors} tone="blue" footerLeft="Batch roster" />
        <KpiCard label="Pending Statements" value={formatIN(rows.filter((r) => r.status === 'Pending').length)} icon={Scissors} tone="amber" footerLeft="Will reflect rate changes" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search statement, farmer, village…"
          searchKeys={['statementNo', 'farmerName', 'villageName']}
          pageSize={10}
        />
      </section>
    </div>
  );
}
