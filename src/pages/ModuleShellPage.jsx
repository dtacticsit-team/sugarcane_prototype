import React, { useState } from 'react';
import { Layers, ArrowRight, CheckCircle2 } from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';
import { findNavItem } from '../config/navigation';
import { PageHeader } from '../components/ui/PageHeader';
import { ComplianceBanner } from '../components/ui/ComplianceBanner';
import { DataTable } from '../components/ui/DataTable';
import { SearchableSelect } from '../components/ui/SearchableSelect';
import { StatusBadge } from '../components/ui/StatusBadge';

const WORKFLOW_CHAIN = [
  '1. Farmer Reg.',
  '2. Field Reg.',
  '3. Cultivation',
  '4. Agreement',
  '5. Inspection',
  '6. Maturity',
  '7. Seniority Queue',
  '8. Harvest Plan',
  '9. Cutting Order',
  '10. Batch Alloc.',
  '11. Trip Sheet',
  '12. Gate Entry',
  '13. Weighbridge',
  '14. Cane Yard',
  '15. Crushing',
  '16. Production',
  '17. Farmer Payment',
];

export function ModuleShellPage() {
  const { activePage, activeRole, queueSnapshot, divisions, navigateTo, addToast } = usePrototype();
  const { group, item } = findNavItem(activePage);
  const [selectedDivision, setSelectedDivision] = useState(divisions[0]?.id || '');

  const previewColumns = [
    { key: 'id', label: 'Ref ID', sortable: true },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'village', label: 'Village (Pandavapura)', sortable: true },
    { key: 'fieldCode', label: 'Field', sortable: true },
    {
      key: 'scheduleStatus',
      label: 'Workflow State',
      render: (r) => <StatusBadge status={r.scheduleStatus} />,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`${group.label.toUpperCase()} · SCHEDULED FOR PHASE ${item.phase}`}
        title={item.label}
        subtitle={`Phase 1 layout shell for ${item.label}. Full CRUD, interconnected JSON data files, and state workflows will be built in Phase ${item.phase}.`}
        actions={
          <button type="button" className="btn secondary" onClick={() => navigateTo('overview.dashboard')}>
            Back to Dashboard
          </button>
        }
      />

      <ComplianceBanner
        title={`Phase 1 Navigation & Reusable UI Shell (${activeRole.label} View)`}
        description={`This module sits at "${item.workflowStage || group.label}" in the 17-step CANE360 workflow. All Phase 2–8 modules will read and update the single shared React data context.`}
        pillText={`PHASE ${item.phase} TARGET`}
      />

      <div className="workflow-ribbon" aria-label="End-to-end CANE360 workflow">
        {WORKFLOW_CHAIN.map((step) => {
          const isMatch =
            item.workflowStage && step.toLowerCase().includes(item.workflowStage.split('.')[0].toLowerCase());
          return (
            <div key={step} className={`workflow-step ${isMatch ? 'active' : ''}`}>
              <span>{step}</span>
              <ArrowRight size={11} style={{ opacity: 0.45 }} />
            </div>
          );
        })}
      </div>

      <div className="grid-equal-2" style={{ marginBottom: 16 }}>
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Reusable Searchable Filter Preview</h2>
              <p>Shared SearchableSelect component ready for Phase 2–8 forms</p>
            </div>
            <Layers size={16} style={{ color: 'var(--brand-primary)' }} />
          </div>
          <div className="panel-body">
            <label className="form-field">
              Select Pandavapura Division
              <SearchableSelect
                value={selectedDivision}
                onChange={(val) => {
                  setSelectedDivision(val);
                  addToast(`Filtered module preview to division ${val}`);
                }}
                options={divisions.map((d) => ({
                  value: d.id,
                  label: d.name,
                  sublabel: `Incharge: ${d.incharge} · ${d.villages} villages`,
                }))}
              />
            </label>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Phase {item.phase} Implementation Readiness</h2>
              <p>Guaranteed constraints for this module</p>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--brand-primary)' }} />
              <span>Reads & mutates single shared React Context (no duplicate state copies)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--brand-primary)' }} />
              <span>Uses official Pandavapura village master codes & linked record IDs</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--brand-primary)' }} />
              <span>Supports List, Search, Filter, View, Create, Edit, Status Update & Confirm</span>
            </div>
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Connected Workflow Records Preview (Demo)</h2>
            <p>Powered by reusable DataTable component (Phase 1)</p>
          </div>
        </div>
        <DataTable
          columns={previewColumns}
          rows={queueSnapshot}
          searchPlaceholder={`Search ${item.label.toLowerCase()} preview…`}
          searchKeys={['id', 'farmerName', 'village', 'fieldCode']}
          pageSize={5}
          onRowClick={(r) => addToast(`Preview record: ${r.id} · ${r.farmerName}`)}
        />
      </section>
    </div>
  );
}
