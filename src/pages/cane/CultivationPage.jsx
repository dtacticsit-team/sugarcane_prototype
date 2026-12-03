import React, { useMemo, useState } from 'react';
import { Sprout, Plus, Pencil, Eye, Calendar } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

function addDays(dateStr, days) {
  if (!dateStr) return '';
  const ms = new Date(`${dateStr}T00:00:00Z`).getTime();
  return new Date(ms + Number(days || 360) * 86400000).toISOString().slice(0, 10);
}

export function CultivationPage() {
  const { dataState, addRecord, updateRecord, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    fieldId: '',
    variety: 'Co-86032',
    cropType: 'Plant',
    plantedOn: '2026-01-15',
    maturityDaysRequired: '360',
    estimatedTonsPerAcre: '40',
  });

  const refDate = dataState.dashboardConfig?.referenceDate || '2026-12-02';
  const refMs = new Date(`${refDate}T00:00:00Z`).getTime();

  const fieldMap = useMemo(
    () => Object.fromEntries(dataState.fields.map((f) => [f.id, f])),
    [dataState.fields]
  );
  const farmerMap = useMemo(
    () => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])),
    [dataState.farmers]
  );
  const villageMap = useMemo(
    () => Object.fromEntries(dataState.villages.map((v) => [v.id, v])),
    [dataState.villages]
  );

  const rows = useMemo(() => {
    return dataState.cultivation.map((c) => {
      const fld = fieldMap[c.fieldId];
      const plantedMs = new Date(`${c.plantedOn}T00:00:00Z`).getTime();
      const ageDays = Math.max(0, Math.round((refMs - plantedMs) / 86400000));
      const maturityStatus = c.expectedMaturityDate <= refDate ? 'Eligible' : 'Growing';
      return {
        ...c,
        fieldCode: fld?.code || '—',
        fieldName: fld?.name || '—',
        acres: fld?.acres || 0,
        farmerName: farmerMap[c.farmerId]?.name || '—',
        villageName: villageMap[fld?.villageId]?.name || '—',
        ageDays,
        maturityStatus,
      };
    });
  }, [dataState.cultivation, fieldMap, farmerMap, villageMap, refDate, refMs]);

  const matureCount = rows.filter((r) => r.maturityStatus === 'Eligible').length;
  const avgYield = rows.length
    ? Math.round((rows.reduce((s, r) => s + Number(r.estimatedTonsPerAcre || 0), 0) / rows.length) * 10) / 10
    : 0;

  const openCreate = () => {
    const unrecorded =
      dataState.fields.find((f) => !dataState.cultivation.some((c) => c.fieldId === f.id)) ||
      dataState.fields[0];
    setForm({
      fieldId: unrecorded?.id || '',
      variety: 'Co-86032',
      cropType: 'Plant',
      plantedOn: '2026-01-15',
      maturityDaysRequired: '360',
      estimatedTonsPerAcre: '40',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      fieldId: row.fieldId,
      variety: row.variety,
      cropType: row.cropType,
      plantedOn: row.plantedOn,
      maturityDaysRequired: String(row.maturityDaysRequired || 360),
      estimatedTonsPerAcre: String(row.estimatedTonsPerAcre || 40),
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    const fld = fieldMap[form.fieldId];
    if (!fld) {
      addToast('Please select a valid field.', 'amber');
      return;
    }
    const maturityDaysRequired = Math.max(240, Number(form.maturityDaysRequired) || 360);
    const expectedMaturityDate = addDays(form.plantedOn, maturityDaysRequired);
    const payload = {
      fieldId: fld.id,
      farmerId: fld.farmerId,
      variety: form.variety,
      cropType: form.cropType,
      plantedOn: form.plantedOn,
      maturityDaysRequired,
      expectedMaturityDate,
      estimatedTonsPerAcre: Math.max(10, Number(form.estimatedTonsPerAcre) || 40),
    };

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.cultivation, 'CLT', 4);
      addRecord('cultivation', { id, ...payload, isDemo: true });
      addToast(`Cultivation recorded for ${fld.code} (Maturity: ${expectedMaturityDate}).`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('cultivation', selectedId, payload);
      // Sync maturity eligibility on linked seniority record without changing originalRank
      const linkedSen = dataState.seniority.find((s) => s.fieldId === fld.id);
      if (linkedSen) {
        updateRecord('seniority', linkedSen.id, {
          maturityEligible: expectedMaturityDate <= refDate,
          permittedHarvestDate: expectedMaturityDate,
        });
      }
      addToast(`Cultivation updated for ${fld.code}.`);
    }
    setModalMode(null);
  };

  const detail = selectedId && modalMode === 'view' ? rows.find((r) => r.id === selectedId) : null;

  const columns = [
    {
      key: 'fieldCode',
      label: 'Field',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.fieldCode}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {r.farmerName} · {r.villageName}
          </div>
        </div>
      ),
    },
    { key: 'variety', label: 'Variety', sortable: true },
    { key: 'cropType', label: 'Crop Type', render: (r) => <StatusBadge status={r.cropType} /> },
    { key: 'plantedOn', label: 'Planted On', sortable: true },
    { key: 'ageDays', label: 'Age', sortable: true, render: (r) => `${r.ageDays} d` },
    { key: 'expectedMaturityDate', label: 'Maturity Date', sortable: true },
    { key: 'estimatedTonsPerAcre', label: 'Est. Yield', sortable: true, render: (r) => `${r.estimatedTonsPerAcre} t/ac` },
    { key: 'maturityStatus', label: 'Eligibility', render: (r) => <StatusBadge status={r.maturityStatus} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="icon-btn"
            title="View cultivation details"
            onClick={() => {
              setSelectedId(r.id);
              setModalMode('view');
            }}
          >
            <Eye size={15} />
          </button>
          <button type="button" className="icon-btn" title="Edit cultivation" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="CANE MANAGEMENT · STEP 3 OF WORKFLOW"
        title="Cultivation Management"
        subtitle="Crop varieties, planting dates, ratoon cycles, and maturity window tracking feeding Crop Maturity & Seniority."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Add Cultivation
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Cultivated Plots" value={formatIN(rows.length)} icon={Sprout} tone="green" footerLeft="Active crop records" />
        <KpiCard label="Mature / Eligible" value={formatIN(matureCount)} icon={Calendar} tone="green" footerLeft={`As of ${refDate}`} />
        <KpiCard label="Still Growing" value={formatIN(rows.length - matureCount)} icon={Sprout} tone="amber" footerLeft="Below maturity window" />
        <KpiCard label="Avg Est. Yield" value={`${avgYield} t/ac`} icon={Sprout} tone="blue" footerLeft="Across all varieties" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search field, farmer, village, variety…"
          searchKeys={['id', 'fieldCode', 'farmerName', 'villageName', 'variety']}
          filters={[
            { key: 'cropType', label: 'Crop Type', options: ['Plant', 'Ratoon-1', 'Ratoon-2'] },
            { key: 'variety', label: 'Variety', options: ['Co-86032', 'Co-62175', 'CoVC-99463', 'SNK-09293'] },
            { key: 'maturityStatus', label: 'Eligibility', options: ['Eligible', 'Growing'] },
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
        kicker="CULTIVATION MANAGEMENT"
        title={modalMode === 'create' ? 'Record Cultivation (Demo)' : `Edit Cultivation · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="cultivation-form" className="btn primary">
              Save Cultivation
            </button>
          </>
        }
      >
        <form id="cultivation-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Field *</span>
            <SearchableSelect
              value={form.fieldId}
              onChange={(fieldId) => setForm({ ...form, fieldId })}
              options={dataState.fields.map((f) => ({
                value: f.id,
                label: `${f.code} · ${f.name} (${f.acres} ac)`,
                sublabel: `${farmerMap[f.farmerId]?.name || ''} · ${villageMap[f.villageId]?.name || ''}`,
              }))}
              placeholder="Select field…"
            />
          </div>
          <label className="form-field">
            Cane Variety
            <select value={form.variety} onChange={(e) => setForm({ ...form, variety: e.target.value })}>
              <option value="Co-86032">Co-86032</option>
              <option value="Co-62175">Co-62175</option>
              <option value="CoVC-99463">CoVC-99463</option>
              <option value="SNK-09293">SNK-09293</option>
            </select>
          </label>
          <label className="form-field">
            Crop Type
            <select value={form.cropType} onChange={(e) => setForm({ ...form, cropType: e.target.value })}>
              <option value="Plant">Plant</option>
              <option value="Ratoon-1">Ratoon-1</option>
              <option value="Ratoon-2">Ratoon-2</option>
            </select>
          </label>
          <label className="form-field">
            Planting Date *
            <input
              type="date"
              required
              value={form.plantedOn}
              onChange={(e) => setForm({ ...form, plantedOn: e.target.value })}
            />
          </label>
          <label className="form-field">
            Maturity Days Required
            <input
              type="number"
              min="240"
              max="450"
              value={form.maturityDaysRequired}
              onChange={(e) => setForm({ ...form, maturityDaysRequired: e.target.value })}
            />
            <small>Expected maturity: {addDays(form.plantedOn, form.maturityDaysRequired)}</small>
          </label>
          <label className="form-field full">
            Estimated Yield (tons / acre)
            <input
              type="number"
              min="10"
              step="0.5"
              value={form.estimatedTonsPerAcre}
              onChange={(e) => setForm({ ...form, estimatedTonsPerAcre: e.target.value })}
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(detail)}
        onClose={() => setModalMode(null)}
        compact
        kicker={`CULTIVATION · ${detail?.id}`}
        title={`${detail?.fieldCode} · ${detail?.variety}`}
        footer={
          <button type="button" className="btn primary" onClick={() => setModalMode(null)}>
            Close
          </button>
        }
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
            <div><b>Farmer:</b> {detail.farmerName}</div>
            <div><b>Village:</b> {detail.villageName}</div>
            <div><b>Crop Type:</b> <StatusBadge status={detail.cropType} /></div>
            <div><b>Planted On:</b> {detail.plantedOn} ({detail.ageDays} days old)</div>
            <div><b>Expected Maturity:</b> {detail.expectedMaturityDate}</div>
            <div><b>Eligibility:</b> <StatusBadge status={detail.maturityStatus} /></div>
            <div><b>Estimated Yield:</b> {detail.estimatedTonsPerAcre} tons/acre</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
