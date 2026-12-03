import React, { useMemo, useState } from 'react';
import { Sprout, Plus, Eye, Pencil, FileCheck2 } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

const EMPTY_FORM = {
  farmerId: '',
  villageId: '',
  code: '',
  name: '',
  acres: '2.5',
  soilType: 'Red Loam',
  irrigationType: 'Canal (KR Sagar)',
};

export function FieldsPage() {
  const { dataState, addRecord, updateRecord, addToast, getFieldDetailsById, navigateTo } =
    usePrototype();

  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const farmerMap = useMemo(
    () => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])),
    [dataState.farmers]
  );
  const villageMap = useMemo(
    () => Object.fromEntries(dataState.villages.map((v) => [v.id, v])),
    [dataState.villages]
  );
  const divisionMap = useMemo(
    () => Object.fromEntries(dataState.divisions.map((d) => [d.id, d])),
    [dataState.divisions]
  );
  const agreementByField = useMemo(
    () => Object.fromEntries(dataState.agreements.map((a) => [a.fieldId, a])),
    [dataState.agreements]
  );
  const cultByField = useMemo(
    () => Object.fromEntries(dataState.cultivation.map((c) => [c.fieldId, c])),
    [dataState.cultivation]
  );

  const rows = useMemo(() => {
    return dataState.fields.map((fld) => {
      const agr = agreementByField[fld.id];
      const clt = cultByField[fld.id];
      return {
        ...fld,
        farmerName: farmerMap[fld.farmerId]?.name || '—',
        villageName: villageMap[fld.villageId]?.name || '—',
        divisionName: divisionMap[fld.divisionId]?.name || '—',
        variety: clt?.variety || 'Not recorded',
        agreementStatus: agr ? agr.status : 'No Agreement',
      };
    });
  }, [dataState.fields, farmerMap, villageMap, divisionMap, agreementByField, cultByField]);

  const totalAcres = Math.round(rows.reduce((s, r) => s + Number(r.acres || 0), 0) * 10) / 10;
  const agreedFields = rows.filter((r) => r.agreementStatus !== 'No Agreement').length;

  const openCreate = () => {
    const defaultFarmer = dataState.farmers[0];
    setForm({
      ...EMPTY_FORM,
      farmerId: defaultFarmer?.id || '',
      villageId: defaultFarmer?.villageId || dataState.villages[0]?.id || '',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      farmerId: row.farmerId,
      villageId: row.villageId,
      code: row.code,
      name: row.name,
      acres: String(row.acres),
      soilType: row.soilType,
      irrigationType: row.irrigationType,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.farmerId || !form.villageId || !form.name.trim()) {
      addToast('Farmer, village, and plot name are required.', 'amber');
      return;
    }
    const village = villageMap[form.villageId];
    const divisionId = village?.divisionId || 'DIV-01';
    const acres = Math.max(0.1, Math.round(Number(form.acres) * 100) / 100);

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.fields, 'FLD', 4);
      addRecord('fields', {
        id,
        code: form.code.trim() || `SY-${id.replace('FLD-', '')}`,
        name: form.name.trim(),
        farmerId: form.farmerId,
        villageId: form.villageId,
        divisionId,
        acres,
        soilType: form.soilType,
        irrigationType: form.irrigationType,
        isDemo: true,
      });
      addToast(`Field ${form.name.trim()} (${id}) registered. Available in Cultivation & Agreements.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('fields', selectedId, {
        farmerId: form.farmerId,
        villageId: form.villageId,
        divisionId,
        code: form.code.trim(),
        name: form.name.trim(),
        acres,
        soilType: form.soilType,
        irrigationType: form.irrigationType,
      });
      addToast(`Updated field ${form.name.trim()}.`);
    }
    setModalMode(null);
  };

  const detail = selectedId && modalMode === 'view' ? getFieldDetailsById(selectedId) : null;

  const columns = [
    {
      key: 'name',
      label: 'Plot / Field',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.name}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {r.id} · {r.code}
          </div>
        </div>
      ),
    },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'villageName', label: 'Village', sortable: true },
    { key: 'divisionName', label: 'Division', sortable: true },
    { key: 'acres', label: 'Acres', sortable: true, render: (r) => `${r.acres} ac` },
    { key: 'variety', label: 'Variety', sortable: true },
    { key: 'irrigationType', label: 'Irrigation' },
    {
      key: 'agreementStatus',
      label: 'Agreement',
      render: (r) => <StatusBadge status={r.agreementStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="icon-btn"
            title="View field 360"
            onClick={() => {
              setSelectedId(r.id);
              setModalMode('view');
            }}
          >
            <Eye size={15} />
          </button>
          <button type="button" className="icon-btn" title="Edit field" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="CANE MANAGEMENT · STEP 2 OF WORKFLOW"
        title="Field Master"
        subtitle="Registered sugarcane plots linked to farmers, villages, cultivation, agreements, inspections, and seniority."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Register Field
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Registered Fields" value={formatIN(rows.length)} icon={Sprout} tone="green" footerLeft="Linked to Farmer Master" />
        <KpiCard label="Total Registered Area" value={`${formatIN(totalAcres)} ac`} icon={Sprout} tone="blue" footerLeft="Derived from fields" />
        <KpiCard label="Fields with Agreements" value={formatIN(agreedFields)} icon={FileCheck2} tone="green" footerLeft={`${rows.length - agreedFields} uncontracted`} />
        <KpiCard label="Divisions Active" value={formatIN(dataState.divisions.length)} icon={Sprout} tone="amber" footerLeft="Pandavapura Zone" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search plot, survey code, farmer, village…"
          searchKeys={['id', 'code', 'name', 'farmerName', 'villageName', 'variety']}
          filters={[
            { key: 'divisionName', label: 'Division', options: dataState.divisions.map((d) => d.name) },
            { key: 'agreementStatus', label: 'Agreement', options: ['Active', 'Completed', 'Pending', 'No Agreement'] },
          ]}
          pageSize={10}
          onRowClick={(r) => {
            setSelectedId(r.id);
            setModalMode('view');
          }}
        />
      </section>

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        onClose={() => setModalMode(null)}
        kicker="FIELD MASTER"
        title={modalMode === 'create' ? 'Register Sugarcane Field (Demo)' : `Edit Field · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="field-form" className="btn primary">
              {modalMode === 'create' ? 'Save Field' : 'Update Field'}
            </button>
          </>
        }
      >
        <form id="field-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Farmer *</span>
            <SearchableSelect
              value={form.farmerId}
              onChange={(farmerId) => {
                const f = farmerMap[farmerId];
                setForm({ ...form, farmerId, villageId: f?.villageId || form.villageId });
              }}
              options={dataState.farmers.map((f) => ({
                value: f.id,
                label: `${f.name} (${f.id})`,
                sublabel: `${villageMap[f.villageId]?.name || ''} · ${f.phone}`,
              }))}
              placeholder="Search farmer…"
            />
          </div>

          <div className="form-field full">
            <span>Village *</span>
            <SearchableSelect
              value={form.villageId}
              onChange={(villageId) => setForm({ ...form, villageId })}
              options={dataState.villages.map((v) => ({
                value: v.id,
                label: `${v.name} (${v.code})`,
                sublabel: divisionMap[v.divisionId]?.name || '',
              }))}
              placeholder="Search village…"
            />
          </div>

          <label className="form-field">
            Plot / Survey Name *
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Plot 1 · Sy.42/2"
            />
          </label>
          <label className="form-field">
            Survey Code
            <input
              type="text"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="e.g. SY-341"
            />
          </label>
          <label className="form-field">
            Area (Acres) *
            <input
              type="number"
              min="0.1"
              step="0.1"
              required
              value={form.acres}
              onChange={(e) => setForm({ ...form, acres: e.target.value })}
            />
          </label>
          <label className="form-field">
            Soil Type
            <select value={form.soilType} onChange={(e) => setForm({ ...form, soilType: e.target.value })}>
              <option value="Red Loam">Red Loam</option>
              <option value="Black Clay">Black Clay</option>
              <option value="Alluvial Cauvery Basin">Alluvial Cauvery Basin</option>
            </select>
          </label>
          <label className="form-field full">
            Irrigation Source
            <select
              value={form.irrigationType}
              onChange={(e) => setForm({ ...form, irrigationType: e.target.value })}
            >
              <option value="Canal (KR Sagar)">Canal (KR Sagar)</option>
              <option value="Borewell">Borewell</option>
              <option value="Drip + Canal">Drip + Canal</option>
            </select>
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(detail)}
        onClose={() => setModalMode(null)}
        kicker={`FIELD 360 · ${detail?.id}`}
        title={detail?.name || 'Field Details'}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Close
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                setModalMode(null);
                navigateTo('cane.agreements');
              }}
            >
              Go to Agreements
            </button>
          </>
        }
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 12 }}>
            <div className="grid-equal-2" style={{ marginBottom: 0 }}>
              <div className="target-card">
                <div className="target-card-head">Farmer & Village</div>
                <b>{detail.farmer?.name || '—'}</b>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  {detail.village?.name} · {detail.division?.name}
                </div>
              </div>
              <div className="target-card">
                <div className="target-card-head">Plot Area & Irrigation</div>
                <b>{detail.acres} acres ({detail.code})</b>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                  {detail.soilType} · {detail.irrigationType}
                </div>
              </div>
            </div>

            <div className="target-card">
              <div className="target-card-head">Cultivation, Agreement & Seniority</div>
              <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div>
                  <b>Cultivation:</b>{' '}
                  {detail.cultivation
                    ? `${detail.cultivation.variety} (${detail.cultivation.cropType}) · Planted ${detail.cultivation.plantedOn} · Maturity ${detail.cultivation.expectedMaturityDate}`
                    : 'Not recorded yet'}
                </div>
                <div>
                  <b>Agreement:</b>{' '}
                  {detail.agreement
                    ? `${detail.agreement.agreementNo} (${detail.agreement.status}) · ${detail.agreement.estimatedTons} est. tons`
                    : 'No active agreement'}
                </div>
                <div>
                  <b>Seniority & Harvest:</b>{' '}
                  {detail.seniority
                    ? `Original Rank #${detail.seniority.originalRank} · ${detail.harvestOrder ? `Harvest ${detail.harvestOrder.status}` : 'Queued'}`
                    : 'Assigned upon agreement'}
                </div>
                <div>
                  <b>Inspections Recorded:</b> {detail.inspectionHistory.length}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
