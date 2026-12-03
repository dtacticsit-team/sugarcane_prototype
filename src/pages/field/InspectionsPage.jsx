import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Plus, MapPin, Eye, Pencil } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function InspectionsPage() {
  const { dataState, addRecord, updateRecord, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    fieldId: '',
    officerId: 'USR-011',
    condition: 'Good',
    estimatedYieldTonsPerAcre: '38',
    brixPct: '18.4',
    gpsLat: '12.4950',
    gpsLng: '76.6680',
    notes: '',
  });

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
  const userMap = useMemo(
    () => Object.fromEntries(dataState.users.map((u) => [u.id, u])),
    [dataState.users]
  );

  const officers = useMemo(
    () => dataState.users.filter((u) => u.roleId === 'field_officer'),
    [dataState.users]
  );

  const rows = useMemo(() => {
    return dataState.inspections.map((ins) => {
      const fld = fieldMap[ins.fieldId];
      return {
        ...ins,
        fieldCode: fld?.code || '—',
        farmerName: farmerMap[ins.farmerId]?.name || '—',
        villageName: villageMap[ins.villageId]?.name || '—',
        officerName: userMap[ins.officerId]?.name || '—',
      };
    });
  }, [dataState.inspections, fieldMap, farmerMap, villageMap, userMap]);

  const avgBrix = rows.length
    ? (rows.reduce((s, r) => s + Number(r.brixPct || 0), 0) / rows.length).toFixed(1)
    : '0';

  const openCreate = () => {
    setForm({
      fieldId: dataState.fields[0]?.id || '',
      officerId: officers[0]?.id || 'USR-011',
      condition: 'Good',
      estimatedYieldTonsPerAcre: '38',
      brixPct: '18.5',
      gpsLat: '12.4942',
      gpsLng: '76.6675',
      notes: '',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      fieldId: row.fieldId,
      officerId: row.officerId,
      condition: row.condition,
      estimatedYieldTonsPerAcre: String(row.estimatedYieldTonsPerAcre),
      brixPct: String(row.brixPct),
      gpsLat: String(row.gpsLat),
      gpsLng: String(row.gpsLng),
      notes: row.notes || '',
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const simulateGps = () => {
    const lat = (12.48 + Math.random() * 0.06).toFixed(4);
    const lng = (76.64 + Math.random() * 0.06).toFixed(4);
    setForm((prev) => ({ ...prev, gpsLat: lat, gpsLng: lng }));
    addToast(`Simulated GPS captured: ${lat}, ${lng}`);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const fld = fieldMap[form.fieldId];
    if (!fld) {
      addToast('Please select a field.', 'amber');
      return;
    }
    const payload = {
      fieldId: fld.id,
      farmerId: fld.farmerId,
      villageId: fld.villageId,
      officerId: form.officerId,
      inspectedAt: new Date().toISOString().slice(0, 10),
      condition: form.condition,
      estimatedYieldTonsPerAcre: Number(form.estimatedYieldTonsPerAcre) || 36,
      brixPct: Number(form.brixPct) || 18,
      gpsLat: Number(form.gpsLat) || 12.49,
      gpsLng: Number(form.gpsLng) || 76.66,
      notes: form.notes.trim() || 'Field visit recorded in CANE360 prototype.',
    };

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.inspections, 'INS', 4);
      addRecord('inspections', { id, ...payload, isDemo: true });
      addToast(`Inspection ${id} saved for ${fld.code}.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('inspections', selectedId, payload);
      addToast(`Inspection ${selectedId} updated.`);
    }
    setModalMode(null);
  };

  const detail = selectedId && modalMode === 'view' ? rows.find((r) => r.id === selectedId) : null;

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    {
      key: 'fieldCode',
      label: 'Field & Farmer',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.fieldCode} · {r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.villageName}</div>
        </div>
      ),
    },
    { key: 'condition', label: 'Condition', render: (r) => <StatusBadge status={r.condition} /> },
    { key: 'estimatedYieldTonsPerAcre', label: 'Est. Yield', sortable: true, render: (r) => `${r.estimatedYieldTonsPerAcre} t/ac` },
    { key: 'brixPct', label: 'Brix %', sortable: true, render: (r) => `${r.brixPct}%` },
    { key: 'officerName', label: 'Officer', sortable: true },
    { key: 'inspectedAt', label: 'Date', sortable: true },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button type="button" className="icon-btn" title="View" onClick={() => { setSelectedId(r.id); setModalMode('view'); }}>
            <Eye size={15} />
          </button>
          <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FIELD OPERATIONS · STEP 5 OF WORKFLOW"
        title="Field Inspections"
        subtitle="Crop health, Brix maturity readings, yield estimation, and GPS coordinates recorded by Field Officers."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> New Inspection
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Inspections" value={formatIN(rows.length)} icon={ClipboardCheck} tone="green" footerLeft="Verified field visits" />
        <KpiCard label="Excellent / Good" value={formatIN(rows.filter((r) => ['Excellent', 'Good'].includes(r.condition)).length)} icon={ClipboardCheck} tone="blue" footerLeft="Healthy crop stands" />
        <KpiCard label="Average Brix %" value={`${avgBrix}%`} icon={ClipboardCheck} tone="green" footerLeft="Sample maturity reading" />
        <KpiCard label="Poor Condition Alerts" value={formatIN(rows.filter((r) => r.condition === 'Poor').length)} icon={ClipboardCheck} tone="red" footerLeft="Needs priority review" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search field, farmer, village, officer…"
          searchKeys={['id', 'fieldCode', 'farmerName', 'villageName', 'officerName']}
          filters={[{ key: 'condition', label: 'Condition', options: ['Excellent', 'Good', 'Fair', 'Poor'] }]}
          pageSize={10}
          onRowClick={(r) => { setSelectedId(r.id); setModalMode('view'); }}
        />
      </section>

      <Modal
        open={modalMode === 'create' || modalMode === 'edit'}
        onClose={() => setModalMode(null)}
        kicker="FIELD INSPECTION"
        title={modalMode === 'create' ? 'Record Field Inspection (Demo)' : `Edit Inspection · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="inspection-form" className="btn primary">Save Inspection</button>
          </>
        }
      >
        <form id="inspection-form" onSubmit={handleSave} className="form-grid">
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
            />
          </div>
          <label className="form-field">
            Inspecting Officer
            <select value={form.officerId} onChange={(e) => setForm({ ...form, officerId: e.target.value })}>
              {officers.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </label>
          <label className="form-field">
            Crop Condition
            <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
            </select>
          </label>
          <label className="form-field">
            Est. Yield (tons/acre)
            <input type="number" step="0.5" value={form.estimatedYieldTonsPerAcre} onChange={(e) => setForm({ ...form, estimatedYieldTonsPerAcre: e.target.value })} />
          </label>
          <label className="form-field">
            Brix % Reading
            <input type="number" step="0.1" value={form.brixPct} onChange={(e) => setForm({ ...form, brixPct: e.target.value })} />
          </label>
          <div className="form-field full">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>GPS Coordinates (Simulated)</span>
              <button type="button" className="btn small secondary" onClick={simulateGps}>
                <MapPin size={12} /> Capture Demo GPS
              </button>
            </div>
            <input type="text" readOnly value={`${form.gpsLat}, ${form.gpsLng}`} />
          </div>
          <label className="form-field full">
            Field Notes
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Crop health, irrigation, lodging…" />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(detail)}
        onClose={() => setModalMode(null)}
        compact
        kicker={`INSPECTION · ${detail?.id}`}
        title={`${detail?.fieldCode} · ${detail?.farmerName}`}
        footer={<button type="button" className="btn primary" onClick={() => setModalMode(null)}>Close</button>}
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
            <div><b>Village:</b> {detail.villageName}</div>
            <div><b>Condition:</b> <StatusBadge status={detail.condition} /></div>
            <div><b>Estimated Yield:</b> {detail.estimatedYieldTonsPerAcre} tons/acre</div>
            <div><b>Brix %:</b> {detail.brixPct}%</div>
            <div><b>GPS:</b> {detail.gpsLat}, {detail.gpsLng}</div>
            <div><b>Officer:</b> {detail.officerName} ({detail.inspectedAt})</div>
            <div><b>Notes:</b> {detail.notes}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
