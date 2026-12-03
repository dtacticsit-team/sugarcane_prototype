import React from 'react';
import { MapPinned, Building2, ArrowRight } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';

export function MastersAdminPage() {
  const { divisions, dataState, navigateTo } = usePrototype();

  const divColumns = [
    { key: 'id', label: 'Division ID', sortable: true },
    { key: 'name', label: 'Division Name', sortable: true, render: (r) => <b>{r.name}</b> },
    { key: 'incharge', label: 'Division Incharge', sortable: true },
    { key: 'villages', label: 'Villages', sortable: true },
    { key: 'farmers', label: 'Farmers', sortable: true },
    { key: 'fields', label: 'Fields', sortable: true },
    { key: 'totalAcres', label: 'Total Acres', sortable: true },
    { key: 'agreedAcres', label: 'Agreed Acres', sortable: true },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="ADMINISTRATION · GEO MASTERS"
        title="Division & Village Masters"
        subtitle="Pandavapura division hierarchy and village directory governance."
        actions={
          <button type="button" className="btn primary" onClick={() => navigateTo('cane.villages')}>
            Open Village Master Editor <ArrowRight size={15} />
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Divisions" value={divisions.length} icon={Building2} tone="green" footerLeft="PSSK / MRN Pandavapura" />
        <KpiCard label="Sample Villages" value={dataState.villages.length} icon={MapPinned} tone="blue" footerLeft="Pandavapura Taluk" />
        <KpiCard label="Total Farmers" value={dataState.farmers.length} icon={Building2} tone="green" footerLeft="Linked to divisions" />
        <KpiCard label="Total Plots" value={dataState.fields.length} icon={MapPinned} tone="amber" footerLeft="Across all hoblis" />
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Divisions Master Overview</h2>
            <p>Live counts derived from Villages, Farmers, Fields, and Agreements JSON datasets</p>
          </div>
        </div>
        <DataTable columns={divColumns} rows={divisions} searchPlaceholder="Search division or incharge…" searchKeys={['id', 'name', 'incharge']} pageSize={10} />
      </section>
    </div>
  );
}
