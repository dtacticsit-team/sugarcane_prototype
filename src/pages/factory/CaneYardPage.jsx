import React from 'react';
import { Warehouse, Scale, Factory, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { formatTons } from '../../config/i18n';

export function CaneYardPage() {
  const { caneFlow, dashboardMetrics, dataState, navigateTo } = usePrototype();

  const columns = [
    { key: 'date', label: 'Date', sortable: true, render: (r) => <b>{r.date}</b> },
    { key: 'openingYard', label: 'Opening Stock (t)', sortable: true },
    { key: 'received', label: 'Cane Received (t)', sortable: true, render: (r) => <b style={{ color: 'var(--brand-primary)' }}>+{r.received}</b> },
    { key: 'crushed', label: 'Cane Crushed (t)', sortable: true, render: (r) => <b style={{ color: 'var(--blue-text)' }}>−{r.crushed}</b> },
    { key: 'closingYard', label: 'Closing Stock (t)', sortable: true, render: (r) => <b>{r.closingYard} t</b> },
  ];

  const yardQueueCount = dataState.gateEntries.filter((g) => g.status !== 'Weighed').length;

  return (
    <div>
      <PageHeader
        eyebrow="FACTORY OPERATIONS · STEP 14 OF WORKFLOW"
        title="Cane Yard Inventory"
        subtitle="Real-time yard stock balance computed from Weighbridge receipts and Daily Crushing consumption."
        actions={
          <button type="button" className="btn primary" onClick={() => navigateTo('factory.crushing')}>
            Log Mill Crushing <ArrowRight size={15} />
          </button>
        }
      />

      <ComplianceBanner
        title="Stock Formula: Closing Stock = Opening Stock + Cane Received − Cane Crushed"
        description="Cane Received and Cane Crushed are strictly separated and computed directly from Weighments and Shift Crushing entries."
        pillText="RECONCILED LEDGER"
      />

      <div className="kpi-grid">
        <KpiCard label="Opening Stock (Today)" value={formatTons(dashboardMetrics.openingYardToday)} icon={Warehouse} tone="blue" footerLeft="Carryover from yesterday" />
        <KpiCard label="Cane Received (Today)" value={formatTons(dashboardMetrics.actualReceivedToday)} icon={Scale} tone="green" footerLeft="From Weighbridge net" />
        <KpiCard label="Cane Crushed (Today)" value={formatTons(dashboardMetrics.actualCrushedToday)} icon={Factory} tone="amber" footerLeft="From Crushing shifts" />
        <KpiCard label="Closing Yard Balance" value={formatTons(dashboardMetrics.caneYardBalance)} icon={Warehouse} tone="green" footerLeft={`${yardQueueCount} vehicles in gate/yard`} />
      </div>

      <section className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-head">
          <div>
            <h2>7-Day Cane Yard Closing Stock Trend</h2>
            <p>Updates automatically whenever a Weighment or Crushing entry is recorded</p>
          </div>
        </div>
        <div className="panel-body" style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={caneFlow} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#edf0eb" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#68756b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#68756b' }} />
              <Tooltip />
              <Area type="monotone" dataKey="closingYard" name="Closing Stock (t)" stroke="#246b45" fill="#dcebdd" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Daily Cane Yard Stock Ledger</h2>
            <p>Opening + Received − Crushed = Closing Stock</p>
          </div>
        </div>
        <DataTable columns={columns} rows={[...caneFlow].reverse()} searchPlaceholder="Filter by date…" searchKeys={['date']} pageSize={7} />
      </section>
    </div>
  );
}
