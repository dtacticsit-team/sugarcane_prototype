import React, { useMemo, useState } from 'react';
import { MapPin, Plus, Eye, Pencil } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { Modal } from '../../components/ui/Modal';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

const EMPTY_FORM = {
  code: '',
  name: '',
  divisionId: 'DIV-01',
  hobli: 'Kasaba',
};

export function VillagesPage() {
  const { dataState, addRecord, updateRecord, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const divisionMap = useMemo(
    () => Object.fromEntries(dataState.divisions.map((d) => [d.id, d])),
    [dataState.divisions]
  );

  const rows = useMemo(() => {
    return dataState.villages.map((v) => {
      const farmerCount = dataState.farmers.filter((f) => f.villageId === v.id).length;
      const vFields = dataState.fields.filter((f) => f.villageId === v.id);
      const totalAcres = Math.round(vFields.reduce((s, f) => s + Number(f.acres || 0), 0) * 10) / 10;
      return {
        ...v,
        divisionName: divisionMap[v.divisionId]?.name || '—',
        farmerCount,
        fieldCount: vFields.length,
        totalAcres,
      };
    });
  }, [dataState.villages, dataState.farmers, dataState.fields, divisionMap]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      code: row.code,
      name: row.name,
      divisionId: row.divisionId,
      hobli: row.hobli || '',
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      addToast('Village code and name are required.', 'amber');
      return;
    }
    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.villages, 'VIL', 3);
      addRecord('villages', {
        id,
        code: form.code.trim(),
        name: form.name.trim(),
        divisionId: form.divisionId,
        hobli: form.hobli.trim() || 'Pandavapura',
        taluk: 'Pandavapura',
        district: 'Mandya',
        isDemo: true,
      });
      addToast(`Added village ${form.name.trim()} (${id}).`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('villages', selectedId, {
        code: form.code.trim(),
        name: form.name.trim(),
        divisionId: form.divisionId,
        hobli: form.hobli.trim(),
      });
      addToast(`Updated village ${form.name.trim()}.`);
    }
    setModalMode(null);
  };

  const selectedVillage = selectedId ? rows.find((r) => r.id === selectedId) : null;

  const columns = [
    { key: 'code', label: 'Village Code', sortable: true },
    {
      key: 'name',
      label: 'Village Name',
      sortable: true,
      render: (r) => <b style={{ color: 'var(--text-heading)' }}>{r.name}</b>,
    },
    { key: 'hobli', label: 'Hobli', sortable: true },
    { key: 'divisionName', label: 'Division', sortable: true },
    { key: 'farmerCount', label: 'Farmers', sortable: true },
    { key: 'fieldCount', label: 'Fields', sortable: true },
    { key: 'totalAcres', label: 'Total Acres', sortable: true, render: (r) => `${r.totalAcres} ac` },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="icon-btn"
            title="View village summary"
            onClick={() => {
              setSelectedId(r.id);
              setModalMode('view');
            }}
          >
            <Eye size={15} />
          </button>
          <button type="button" className="icon-btn" title="Edit village" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="CANE MANAGEMENT · GEO MASTER"
        title="Village Master (Pandavapura Taluk)"
        subtitle="Linked village directory used across Farmers, Fields, Agreements, Inspections, and Division Reports."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Add Village
          </button>
        }
      />

      <ComplianceBanner
        title="Prototype Village Sample Active (18 Entries)"
        description="Preserves supplied codes and names cleanly in React state. Ready to swap with the full 172-entry Pandavapura village master JSON."
        pillText="DEMO MASTER"
      />

      <div className="kpi-grid">
        <KpiCard label="Total Villages" value={formatIN(rows.length)} icon={MapPin} tone="green" footerLeft="Pandavapura Taluk" />
        <KpiCard label="Divisions Covered" value={formatIN(dataState.divisions.length)} icon={MapPin} tone="blue" footerLeft="Mandya Zone" />
        <KpiCard label="Linked Farmers" value={formatIN(dataState.farmers.length)} icon={MapPin} tone="green" footerLeft="Across listed villages" />
        <KpiCard label="Linked Fields" value={formatIN(dataState.fields.length)} icon={MapPin} tone="amber" footerLeft="Registered plots" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search village name, code, hobli…"
          searchKeys={['id', 'code', 'name', 'hobli', 'divisionName']}
          filters={[
            { key: 'divisionName', label: 'Division', options: dataState.divisions.map((d) => d.name) },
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
        kicker="VILLAGE MASTER"
        title={modalMode === 'create' ? 'Add Demo Village' : `Edit Village · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="village-form" className="btn primary">
              Save Village
            </button>
          </>
        }
      >
        <form id="village-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Village Code *
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="e.g. PVP-019"
            />
          </label>
          <label className="form-field">
            Village Name *
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Village name"
            />
          </label>
          <label className="form-field">
            Division
            <select
              value={form.divisionId}
              onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
            >
              {dataState.divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            Hobli
            <input
              type="text"
              value={form.hobli}
              onChange={(e) => setForm({ ...form, hobli: e.target.value })}
              placeholder="Hobli"
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(selectedVillage)}
        onClose={() => setModalMode(null)}
        compact
        kicker={`VILLAGE · ${selectedVillage?.code}`}
        title={selectedVillage?.name || 'Village'}
        footer={
          <button type="button" className="btn primary" onClick={() => setModalMode(null)}>
            Close
          </button>
        }
      >
        {selectedVillage && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
            <div><b>ID:</b> {selectedVillage.id}</div>
            <div><b>Division:</b> {selectedVillage.divisionName}</div>
            <div><b>Hobli / Taluk:</b> {selectedVillage.hobli}, {selectedVillage.taluk}</div>
            <div><b>Linked Farmers:</b> {selectedVillage.farmerCount}</div>
            <div><b>Registered Fields:</b> {selectedVillage.fieldCount} ({selectedVillage.totalAcres} acres)</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
