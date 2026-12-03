import React, { useMemo } from 'react';
import { Download, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatIN, formatINR } from '../../config/i18n';

const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

export function ReportsPage({ reportType }) {
  const { dataState, caneFlow, divisions, addToast } = usePrototype();

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const vehicleMap = useMemo(() => Object.fromEntries(dataState.vehicles.map((v) => [v.id, v])), [dataState.vehicles]);

  const reportConfig = useMemo(() => {
    switch (reportType) {
      case 'reports.farmers': {
        const rows = dataState.farmers.map((f) => {
          const flds = dataState.fields.filter((x) => x.farmerId === f.id);
          const del = dataState.weighments.filter((w) => w.farmerId === f.id).reduce((s, w) => s + w.netWeightTons, 0);
          const pay = dataState.payments.filter((p) => p.farmerId === f.id).reduce((s, p) => s + p.netPayable, 0);
          return {
            id: f.id,
            name: f.name,
            village: villageMap[f.villageId]?.name || '—',
            fields: flds.length,
            acres: round1(flds.reduce((s, x) => s + x.acres, 0)),
            deliveredTons: round1(del),
            netPayable: pay,
            status: f.status,
          };
        });
        return {
          title: 'Farmer Summary Report',
          subtitle: 'Farmer-wise plot holdings, weighed cane delivered, and net payable statements.',
          kpis: [
            ['Total Farmers', formatIN(rows.length)],
            ['Active Farmers', formatIN(rows.filter((r) => r.status === 'Active').length)],
            ['Total Delivered', `${formatIN(round1(rows.reduce((s, r) => s + r.deliveredTons, 0)))} t`],
            ['Total Net Payable', formatINR(rows.reduce((s, r) => s + r.netPayable, 0))],
          ],
          chartData: rows.filter((r) => r.deliveredTons > 0).slice(0, 10),
          chartBars: [{ key: 'deliveredTons', name: 'Delivered (t)', color: '#246b45' }],
          xKey: 'name',
          columns: [
            { key: 'name', label: 'Farmer', sortable: true, render: (r) => <b>{r.name}</b> },
            { key: 'village', label: 'Village', sortable: true },
            { key: 'fields', label: 'Fields', sortable: true },
            { key: 'acres', label: 'Acres', sortable: true },
            { key: 'deliveredTons', label: 'Delivered (t)', sortable: true },
            { key: 'netPayable', label: 'Payable', sortable: true, render: (r) => formatINR(r.netPayable) },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ],
          rows,
        };
      }

      case 'reports.villages': {
        const rows = dataState.villages.map((v) => {
          const frms = dataState.farmers.filter((f) => f.villageId === v.id).length;
          const flds = dataState.fields.filter((f) => f.villageId === v.id);
          const tons = dataState.weighments.filter((w) => w.villageId === v.id).reduce((s, w) => s + w.netWeightTons, 0);
          return {
            id: v.id,
            code: v.code,
            name: v.name,
            hobli: v.hobli,
            farmers: frms,
            fields: flds.length,
            acres: round1(flds.reduce((s, x) => s + x.acres, 0)),
            deliveredTons: round1(tons),
          };
        });
        return {
          title: 'Village-Wise Supply Report',
          subtitle: 'Pandavapura Taluk village-level farmer registration, acreage, and cane delivery totals.',
          kpis: [
            ['Villages Listed', formatIN(rows.length)],
            ['Total Farmers', formatIN(rows.reduce((s, r) => s + r.farmers, 0))],
            ['Total Acres', `${formatIN(round1(rows.reduce((s, r) => s + r.acres, 0)))} ac`],
            ['Delivered Cane', `${formatIN(round1(rows.reduce((s, r) => s + r.deliveredTons, 0)))} t`],
          ],
          chartData: rows.slice(0, 10),
          chartBars: [{ key: 'deliveredTons', name: 'Delivered (t)', color: '#246b45' }, { key: 'acres', name: 'Acres', color: '#4b83b3' }],
          xKey: 'name',
          columns: [
            { key: 'code', label: 'Code', sortable: true },
            { key: 'name', label: 'Village', sortable: true, render: (r) => <b>{r.name}</b> },
            { key: 'hobli', label: 'Hobli', sortable: true },
            { key: 'farmers', label: 'Farmers', sortable: true },
            { key: 'fields', label: 'Fields', sortable: true },
            { key: 'acres', label: 'Acres', sortable: true },
            { key: 'deliveredTons', label: 'Delivered (t)', sortable: true },
          ],
          rows,
        };
      }

      case 'reports.divisions': {
        const rows = divisions.map((d) => ({
          ...d,
          coveragePct: d.totalAcres > 0 ? round1((d.agreedAcres / d.totalAcres) * 100) : 0,
        }));
        return {
          title: 'Division Performance Report',
          subtitle: 'Mandya / Pandavapura division-wise agreement coverage and field capacity.',
          kpis: [
            ['Divisions', formatIN(rows.length)],
            ['Total Farmers', formatIN(rows.reduce((s, r) => s + r.farmers, 0))],
            ['Total Acres', `${formatIN(round1(rows.reduce((s, r) => s + r.totalAcres, 0)))} ac`],
            ['Agreed Acres', `${formatIN(round1(rows.reduce((s, r) => s + r.agreedAcres, 0)))} ac`],
          ],
          chartData: rows,
          chartBars: [{ key: 'totalAcres', name: 'Total Acres', color: '#4b83b3' }, { key: 'agreedAcres', name: 'Agreed Acres', color: '#246b45' }],
          xKey: 'name',
          columns: [
            { key: 'name', label: 'Division', sortable: true, render: (r) => <b>{r.name}</b> },
            { key: 'incharge', label: 'Incharge', sortable: true },
            { key: 'villages', label: 'Villages', sortable: true },
            { key: 'farmers', label: 'Farmers', sortable: true },
            { key: 'fields', label: 'Fields', sortable: true },
            { key: 'totalAcres', label: 'Total Acres', sortable: true },
            { key: 'agreedAcres', label: 'Agreed Acres', sortable: true },
            { key: 'coveragePct', label: 'Coverage %', sortable: true, render: (r) => `${r.coveragePct}%` },
          ],
          rows,
        };
      }

      case 'reports.cultivation': {
        const byVariety = {};
        for (const c of dataState.cultivation) {
          const fld = fieldMap[c.fieldId];
          if (!byVariety[c.variety]) byVariety[c.variety] = { id: c.variety, variety: c.variety, plots: 0, acres: 0, plant: 0, ratoon: 0 };
          byVariety[c.variety].plots += 1;
          byVariety[c.variety].acres = round1(byVariety[c.variety].acres + (fld?.acres || 0));
          if (c.cropType === 'Plant') byVariety[c.variety].plant += 1;
          else byVariety[c.variety].ratoon += 1;
        }
        const rows = Object.values(byVariety);
        return {
          title: 'Cultivation & Variety Report',
          subtitle: 'Variety distribution, Plant vs Ratoon breakdown, and cultivated acreage.',
          kpis: [
            ['Cultivated Plots', formatIN(dataState.cultivation.length)],
            ['Varieties', formatIN(rows.length)],
            ['Plant Crops', formatIN(rows.reduce((s, r) => s + r.plant, 0))],
            ['Ratoon Crops', formatIN(rows.reduce((s, r) => s + r.ratoon, 0))],
          ],
          chartData: rows,
          chartBars: [{ key: 'plots', name: 'Plot Count', color: '#246b45' }, { key: 'acres', name: 'Total Acres', color: '#c77d2b' }],
          xKey: 'variety',
          columns: [
            { key: 'variety', label: 'Variety', sortable: true, render: (r) => <b>{r.variety}</b> },
            { key: 'plots', label: 'Plots', sortable: true },
            { key: 'acres', label: 'Acres', sortable: true },
            { key: 'plant', label: 'Plant Crop', sortable: true },
            { key: 'ratoon', label: 'Ratoon Crops', sortable: true },
          ],
          rows,
        };
      }

      case 'reports.harvest': {
        const rows = dataState.harvestOrders.map((h) => ({
          id: h.id,
          orderNo: h.orderNo,
          farmer: farmerMap[h.farmerId]?.name || '—',
          village: villageMap[h.villageId]?.name || '—',
          scheduledDate: h.scheduledDate,
          exception: h.earlyException ? 'Early' : h.priorityException ? 'Priority' : 'Standard',
          status: h.status,
        }));
        const statusAgg = ['Completed', 'Weighed', 'In Transit', 'Scheduled', 'Pending Approval', 'Early Request', 'Held'].map((st) => ({
          status: st,
          count: rows.filter((r) => r.status === st).length,
        }));
        return {
          title: 'Harvest Execution Report',
          subtitle: 'Harvest order status pipeline, exception frequency, and scheduled completion.',
          kpis: [
            ['Total Orders', formatIN(rows.length)],
            ['Completed / Weighed', formatIN(rows.filter((r) => ['Completed', 'Weighed'].includes(r.status)).length)],
            ['Scheduled / Transit', formatIN(rows.filter((r) => ['Scheduled', 'In Transit'].includes(r.status)).length)],
            ['Exceptions', formatIN(rows.filter((r) => r.exception !== 'Standard').length)],
          ],
          chartData: statusAgg,
          chartBars: [{ key: 'count', name: 'Orders', color: '#246b45' }],
          xKey: 'status',
          columns: [
            { key: 'orderNo', label: 'Order No', sortable: true, render: (r) => <b>{r.orderNo}</b> },
            { key: 'farmer', label: 'Farmer', sortable: true },
            { key: 'village', label: 'Village', sortable: true },
            { key: 'scheduledDate', label: 'Scheduled Date', sortable: true },
            { key: 'exception', label: 'Queue Type', sortable: true },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ],
          rows,
        };
      }

      case 'reports.transport': {
        const rows = dataState.vehicles.map((v) => {
          const trips = dataState.tripSheets.filter((t) => t.vehicleId === v.id);
          const tons = dataState.weighments.filter((w) => w.vehicleId === v.id).reduce((s, w) => s + w.netWeightTons, 0);
          return {
            id: v.id,
            regNo: v.regNo,
            vehicleType: v.vehicleType,
            transporter: v.transporterName,
            tripCount: trips.length,
            hauledTons: round1(tons),
            status: v.status,
          };
        });
        return {
          title: 'Transport & Fleet Utilization Report',
          subtitle: 'Trip counts and total cane hauled per transport vehicle.',
          kpis: [
            ['Fleet Size', formatIN(rows.length)],
            ['Total Trips', formatIN(rows.reduce((s, r) => s + r.tripCount, 0))],
            ['Total Hauled', `${formatIN(round1(rows.reduce((s, r) => s + r.hauledTons, 0)))} t`],
            ['Active Vehicles', formatIN(rows.filter((r) => r.status === 'Active').length)],
          ],
          chartData: rows.slice(0, 10),
          chartBars: [{ key: 'hauledTons', name: 'Hauled (t)', color: '#246b45' }],
          xKey: 'regNo',
          columns: [
            { key: 'regNo', label: 'Vehicle', sortable: true, render: (r) => <b>{r.regNo}</b> },
            { key: 'vehicleType', label: 'Type', sortable: true },
            { key: 'transporter', label: 'Transporter', sortable: true },
            { key: 'tripCount', label: 'Trips', sortable: true },
            { key: 'hauledTons', label: 'Hauled (t)', sortable: true },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ],
          rows,
        };
      }

      case 'reports.weighbridge': {
        const rows = dataState.weighments.map((w) => ({
          id: w.id,
          slipNo: w.slipNo,
          date: w.weighmentDate,
          farmer: farmerMap[w.farmerId]?.name || '—',
          vehicle: vehicleMap[w.vehicleId]?.regNo || '—',
          gross: w.grossWeightTons,
          tare: w.tareWeightTons,
          net: w.netWeightTons,
        }));
        return {
          title: 'Weighbridge Slip Audit Report',
          subtitle: 'Gross, Tare, and verified Net Weight (Gross − Tare) across all slips.',
          kpis: [
            ['Weighment Slips', formatIN(rows.length)],
            ['Total Gross', `${formatIN(round1(rows.reduce((s, r) => s + r.gross, 0)))} t`],
            ['Total Tare', `${formatIN(round1(rows.reduce((s, r) => s + r.tare, 0)))} t`],
            ['Total Net Cane', `${formatIN(round1(rows.reduce((s, r) => s + r.net, 0)))} t`],
          ],
          chartData: caneFlow,
          chartBars: [{ key: 'received', name: 'Daily Net Received (t)', color: '#246b45' }],
          xKey: 'day',
          columns: [
            { key: 'slipNo', label: 'Slip No', sortable: true, render: (r) => <b>{r.slipNo}</b> },
            { key: 'date', label: 'Date', sortable: true },
            { key: 'farmer', label: 'Farmer', sortable: true },
            { key: 'vehicle', label: 'Vehicle', sortable: true },
            { key: 'gross', label: 'Gross (t)', sortable: true },
            { key: 'tare', label: 'Tare (t)', sortable: true },
            { key: 'net', label: 'Net (t)', sortable: true, render: (r) => <b>{r.net} t</b> },
          ],
          rows,
        };
      }

      case 'reports.cane_receipt':
        return {
          title: 'Cane Receipt vs Target Report',
          subtitle: 'Daily cane receipt tonnage compared with configured daily crushing targets (separate from Cane Crushed).',
          kpis: [
            ['7-Day Received', `${formatIN(round1(caneFlow.reduce((s, d) => s + d.received, 0)))} t`],
            ['Daily Target', `${formatIN(dataState.dashboardConfig.dailyTargetTons)} t`],
            ['Latest Day Received', `${caneFlow[caneFlow.length - 1]?.received || 0} t`],
            ['Yard Closing Stock', `${caneFlow[caneFlow.length - 1]?.closingYard || 0} t`],
          ],
          chartData: caneFlow,
          chartBars: [{ key: 'received', name: 'Cane Received (t)', color: '#246b45' }, { key: 'closingYard', name: 'Yard Closing (t)', color: '#c77d2b' }],
          xKey: 'day',
          columns: [
            { key: 'date', label: 'Date', sortable: true, render: (r) => <b>{r.date}</b> },
            { key: 'openingYard', label: 'Opening Stock (t)', sortable: true },
            { key: 'received', label: 'Cane Received (t)', sortable: true },
            { key: 'target', label: 'Daily Target (t)', sortable: true },
            { key: 'closingYard', label: 'Closing Stock (t)', sortable: true },
          ],
          rows: caneFlow,
        };

      case 'reports.crushing':
        return {
          title: 'Daily Crushing & Production Report',
          subtitle: 'Shift-wise cane crushed and sample sugar/molasses/bagasse production entries.',
          kpis: [
            ['Shift Logs', formatIN(dataState.crushing.length)],
            ['7-Day Crushed', `${formatIN(round1(dataState.crushing.reduce((s, c) => s + c.crushedTons, 0)))} t`],
            ['Sample Sugar Bags', formatIN(dataState.crushing.reduce((s, c) => s + c.sugarBagsProduced, 0))],
            ['Sample Molasses', `${round1(dataState.crushing.reduce((s, c) => s + c.molassesTons, 0))} t`],
          ],
          chartData: caneFlow,
          chartBars: [{ key: 'crushed', name: 'Cane Crushed (t)', color: '#4b83b3' }, { key: 'received', name: 'Cane Received (t)', color: '#246b45' }],
          xKey: 'day',
          columns: [
            { key: 'date', label: 'Date', sortable: true },
            { key: 'shift', label: 'Shift', sortable: true },
            { key: 'crushedTons', label: 'Crushed (t)', sortable: true, render: (r) => <b>{r.crushedTons} t</b> },
            { key: 'hoursRun', label: 'Hours', sortable: true },
            { key: 'sugarBagsProduced', label: 'Sugar Bags', sortable: true },
            { key: 'molassesTons', label: 'Molasses (t)', sortable: true },
            { key: 'bagasseTons', label: 'Bagasse (t)', sortable: true },
          ],
          rows: dataState.crushing,
        };

      case 'reports.payments':
      default: {
        const rows = dataState.payments.map((p) => ({
          id: p.id,
          statementNo: p.statementNo,
          farmer: farmerMap[p.farmerId]?.name || '—',
          village: villageMap[p.villageId]?.name || '—',
          netTons: p.eligibleNetTons,
          gross: p.grossPayable,
          deductions: p.deductions + p.advances,
          subsidies: p.applicableSubsidies,
          netPayable: p.netPayable,
          status: p.status,
        }));
        return {
          title: 'Farmer Payment Settlement Report',
          subtitle: 'Gross payable, cutting & advance deductions, subsidies, and net payout summary.',
          kpis: [
            ['Total Statements', formatIN(rows.length)],
            ['Gross Payable', formatINR(rows.reduce((s, r) => s + r.gross, 0))],
            ['Pending Payout', formatINR(rows.filter((r) => r.status === 'Pending').reduce((s, r) => s + r.netPayable, 0))],
            ['Paid Payout', formatINR(rows.filter((r) => r.status === 'Paid').reduce((s, r) => s + r.netPayable, 0))],
          ],
          chartData: rows.slice(0, 10),
          chartBars: [{ key: 'gross', name: 'Gross (₹)', color: '#4b83b3' }, { key: 'netPayable', name: 'Net Payable (₹)', color: '#246b45' }],
          xKey: 'farmer',
          columns: [
            { key: 'statementNo', label: 'Statement', sortable: true },
            { key: 'farmer', label: 'Farmer', sortable: true, render: (r) => <b>{r.farmer}</b> },
            { key: 'village', label: 'Village', sortable: true },
            { key: 'netTons', label: 'Net (t)', sortable: true },
            { key: 'gross', label: 'Gross', sortable: true, render: (r) => formatINR(r.gross) },
            { key: 'deductions', label: 'Deductions', sortable: true, render: (r) => formatINR(r.deductions) },
            { key: 'netPayable', label: 'Net Payable', sortable: true, render: (r) => formatINR(r.netPayable) },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ],
          rows,
        };
      }
    }
  }, [reportType, dataState, caneFlow, divisions, farmerMap, fieldMap, villageMap, vehicleMap]);

  const handleExportDemo = () => {
    addToast(`Simulated export prepared for "${reportConfig.title}" (${reportConfig.rows.length} rows).`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="REPORTS & ANALYTICS · LIVE DERIVED DATA"
        title={reportConfig.title}
        subtitle={reportConfig.subtitle}
        actions={
          <button type="button" className="btn primary" onClick={handleExportDemo}>
            <Download size={15} /> Export Demo CSV
          </button>
        }
      />

      <div className="kpi-grid">
        {reportConfig.kpis.map(([label, value]) => (
          <KpiCard key={label} label={label} value={value} icon={BarChart3} tone="green" footerLeft="Derived from shared state" />
        ))}
      </div>

      <section className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-head">
          <div>
            <h2>Analytics Visualization</h2>
            <p>Interactive chart synchronized with current prototype state</p>
          </div>
        </div>
        <div className="panel-body" style={{ height: 250 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportConfig.chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#edf0eb" />
              <XAxis dataKey={reportConfig.xKey} tick={{ fontSize: 10.5, fill: '#68756b' }} />
              <YAxis tick={{ fontSize: 10.5, fill: '#68756b' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {reportConfig.chartBars.map((b) => (
                <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel">
        <DataTable
          columns={reportConfig.columns}
          rows={reportConfig.rows}
          searchPlaceholder="Filter report rows…"
          pageSize={10}
        />
      </section>
    </div>
  );
}
