import React, { useMemo, useState } from 'react';
import { FileCheck2, Plus, Eye, Pencil, Ban, CheckCircle2 } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function AgreementsPage() {
  const { dataState, addRecord, updateRecord, updateStatus, addToast, setConfirmState } =
    usePrototype();

  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    fieldId: '',
    agreedAcres: '',
    estimatedTons: '',
    signedDate: '2026-12-02',
    status: 'Active',
  });

  const farmerMap = useMemo(
    () => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])),
    [dataState.farmers]
  );
  const fieldMap = useMemo(
    () => Object.fromEntries(dataState.fields.map((f) => [f.id, f])),
    [dataState.fields]
  );
  const villageMap = useMemo(
    () => Object.fromEntries(dataState.villages.map((v) => [v.id, v])),
    [dataState.villages]
  );
  const cultByField = useMemo(
    () => Object.fromEntries(dataState.cultivation.map((c) => [c.fieldId, c])),
    [dataState.cultivation]
  );

  const rows = useMemo(() => {
    return dataState.agreements.map((agr) => {
      const fld = fieldMap[agr.fieldId];
      return {
        ...agr,
        farmerName: farmerMap[agr.farmerId]?.name || '—',
        fieldCode: fld?.code || '—',
        fieldName: fld?.name || '—',
        villageName: villageMap[agr.villageId]?.name || '—',
      };
    });
  }, [dataState.agreements, farmerMap, fieldMap, villageMap]);

  const activeCount = rows.filter((r) => r.status === 'Active').length;
  const totalAgreedAcres = Math.round(rows.reduce((s, r) => s + Number(r.agreedAcres || 0), 0) * 10) / 10;
  const totalEstTons = Math.round(rows.reduce((s, r) => s + Number(r.estimatedTons || 0), 0));

  const openCreate = () => {
    const uncontracted =
      dataState.fields.find((f) => !dataState.agreements.some((a) => a.fieldId === f.id)) ||
      dataState.fields[0];
    const clt = uncontracted ? cultByField[uncontracted.id] : null;
    const estYield = clt?.estimatedTonsPerAcre || 40;
    setForm({
      fieldId: uncontracted?.id || '',
      agreedAcres: String(uncontracted?.acres || 2.0),
      estimatedTons: String(Math.round((uncontracted?.acres || 2.0) * estYield)),
      signedDate: '2026-12-02',
      status: 'Active',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      fieldId: row.fieldId,
      agreedAcres: String(row.agreedAcres),
      estimatedTons: String(row.estimatedTons),
      signedDate: row.signedDate,
      status: row.status,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleFieldChange = (fieldId) => {
    const fld = fieldMap[fieldId];
    const clt = cultByField[fieldId];
    const acres = Number(fld?.acres || 2.0);
    const estYield = Number(clt?.estimatedTonsPerAcre || 40);
    setForm((prev) => ({
      ...prev,
      fieldId,
      agreedAcres: String(acres),
      estimatedTons: String(Math.round(acres * estYield)),
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const fld = fieldMap[form.fieldId];
    if (!fld) {
      addToast('Please select a valid registered field.', 'amber');
      return;
    }

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.agreements, 'AGR', 4);
      const agreementNo = `PSSK/2026/${id.replace('AGR-', '')}`;
      addRecord('agreements', {
        id,
        agreementNo,
        farmerId: fld.farmerId,
        fieldId: fld.id,
        villageId: fld.villageId,
        agreedAcres: Math.max(0.1, Number(form.agreedAcres) || fld.acres),
        estimatedTons: Math.max(1, Number(form.estimatedTons) || 40),
        signedDate: form.signedDate,
        status: form.status,
        isDemo: true,
      });

      // Automatically register immutable original seniority if field doesn't have one yet
      const hasSeniority = dataState.seniority.some((s) => s.fieldId === fld.id);
      if (!hasSeniority && form.status === 'Active') {
        const senId = nextSequentialId(dataState.seniority, 'SEN', 4);
        const maxRank = dataState.seniority.reduce((m, s) => Math.max(m, s.originalRank || 0), 0);
        const clt = cultByField[fld.id];
        const refDate = dataState.dashboardConfig?.referenceDate || '2026-12-02';
        const permitted = clt?.expectedMaturityDate || form.signedDate;
        addRecord('seniority', {
          id: senId,
          originalRank: maxRank + 1,
          fieldId: fld.id,
          farmerId: fld.farmerId,
          villageId: fld.villageId,
          agreementId: id,
          registeredAt: new Date().toISOString(),
          maturityEligible: permitted <= refDate,
          permittedHarvestDate: permitted,
          ruleMode: dataState.dashboardConfig?.seniorityRuleMode || 'original_registration_first',
          isDemo: true,
        });
      }
      addToast(`Agreement ${agreementNo} created. Dashboard coverage & seniority updated.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('agreements', selectedId, {
        fieldId: fld.id,
        farmerId: fld.farmerId,
        villageId: fld.villageId,
        agreedAcres: Math.max(0.1, Number(form.agreedAcres) || fld.acres),
        estimatedTons: Math.max(1, Number(form.estimatedTons) || 40),
        signedDate: form.signedDate,
        status: form.status,
      });
      addToast(`Agreement ${selectedId} updated.`);
    }
    setModalMode(null);
  };

  const changeStatus = (row, nextStatus) => {
    setConfirmState({
      kicker: 'AGREEMENT STATUS',
      title: `Mark ${row.agreementNo} as ${nextStatus}?`,
      message: `Farmer: ${row.farmerName} · Field: ${row.fieldCode} (${row.agreedAcres} ac).`,
      confirmLabel: `Set ${nextStatus}`,
      tone: nextStatus === 'Cancelled' ? 'danger' : 'primary',
      onConfirm: () => {
        updateStatus('agreements', row.id, nextStatus);
        addToast(`Agreement ${row.agreementNo} updated to ${nextStatus}.`);
      },
    });
  };

  const detail = selectedId && modalMode === 'view' ? rows.find((r) => r.id === selectedId) : null;

  const columns = [
    {
      key: 'agreementNo',
      label: 'Agreement No',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.agreementNo}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.id}</div>
        </div>
      ),
    },
    { key: 'farmerName', label: 'Farmer', sortable: true },
    { key: 'villageName', label: 'Village', sortable: true },
    { key: 'fieldCode', label: 'Field', sortable: true },
    { key: 'agreedAcres', label: 'Agreed Acres', sortable: true, render: (r) => `${r.agreedAcres} ac` },
    { key: 'estimatedTons', label: 'Est. Tons', sortable: true, render: (r) => `${r.estimatedTons} t` },
    { key: 'signedDate', label: 'Signed Date', sortable: true },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: 4 }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="icon-btn"
            title="View agreement"
            onClick={() => {
              setSelectedId(r.id);
              setModalMode('view');
            }}
          >
            <Eye size={15} />
          </button>
          <button type="button" className="icon-btn" title="Edit agreement" onClick={() => openEdit(r)}>
            <Pencil size={15} />
          </button>
          {r.status !== 'Completed' && (
            <button
              type="button"
              className="icon-btn"
              title="Mark completed"
              onClick={() => changeStatus(r, 'Completed')}
            >
              <CheckCircle2 size={15} />
            </button>
          )}
          {r.status !== 'Cancelled' && (
            <button
              type="button"
              className="icon-btn"
              title="Cancel agreement"
              onClick={() => changeStatus(r, 'Cancelled')}
            >
              <Ban size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="CANE MANAGEMENT · STEP 4 OF WORKFLOW"
        title="Agreement Management"
        subtitle="Cane supply contracts connecting registered fields to factory crushing quotas and initial seniority registration."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> New Agreement
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Agreements" value={formatIN(rows.length)} icon={FileCheck2} tone="green" footerLeft="Contracted plots" />
        <KpiCard label="Active Agreements" value={formatIN(activeCount)} icon={FileCheck2} tone="blue" footerLeft={`${rows.length - activeCount} completed/other`} />
        <KpiCard label="Contracted Area" value={`${formatIN(totalAgreedAcres)} ac`} icon={FileCheck2} tone="green" footerLeft="Updates dashboard coverage" />
        <KpiCard label="Estimated Supply" value={`${formatIN(totalEstTons)} t`} icon={FileCheck2} tone="amber" footerLeft="Projected season cane" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search agreement no, farmer, village, field…"
          searchKeys={['id', 'agreementNo', 'farmerName', 'villageName', 'fieldCode']}
          filters={[
            { key: 'status', label: 'Status', options: ['Active', 'Completed', 'Pending', 'Cancelled'] },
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
        kicker="AGREEMENT MANAGEMENT"
        title={modalMode === 'create' ? 'Create Cane Agreement (Demo)' : `Edit Agreement · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>
              Cancel
            </button>
            <button type="submit" form="agreement-form" className="btn primary">
              Save Agreement
            </button>
          </>
        }
      >
        <form id="agreement-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Registered Field (auto-links Farmer & Village) *</span>
            <SearchableSelect
              value={form.fieldId}
              onChange={handleFieldChange}
              options={dataState.fields.map((f) => ({
                value: f.id,
                label: `${f.code} · ${f.name} (${f.acres} ac)`,
                sublabel: `${farmerMap[f.farmerId]?.name || ''} · ${villageMap[f.villageId]?.name || ''}`,
              }))}
              placeholder="Select field…"
            />
          </div>

          <label className="form-field">
            Agreed Acres *
            <input
              type="number"
              min="0.1"
              step="0.1"
              required
              value={form.agreedAcres}
              onChange={(e) => setForm({ ...form, agreedAcres: e.target.value })}
            />
          </label>
          <label className="form-field">
            Estimated Cane (tons) *
            <input
              type="number"
              min="1"
              step="1"
              required
              value={form.estimatedTons}
              onChange={(e) => setForm({ ...form, estimatedTons: e.target.value })}
            />
          </label>
          <label className="form-field">
            Signed Date *
            <input
              type="date"
              required
              value={form.signedDate}
              onChange={(e) => setForm({ ...form, signedDate: e.target.value })}
            />
          </label>
          <label className="form-field">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>
        </form>
      </Modal>

      <Modal
        open={modalMode === 'view' && Boolean(detail)}
        onClose={() => setModalMode(null)}
        compact
        kicker={`AGREEMENT · ${detail?.agreementNo}`}
        title={detail?.farmerName || 'Agreement Details'}
        footer={
          <button type="button" className="btn primary" onClick={() => setModalMode(null)}>
            Close
          </button>
        }
      >
        {detail && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
            <div><b>Record ID:</b> {detail.id}</div>
            <div><b>Field:</b> {detail.fieldCode} · {detail.fieldName}</div>
            <div><b>Village:</b> {detail.villageName}</div>
            <div><b>Agreed Area:</b> {detail.agreedAcres} acres</div>
            <div><b>Estimated Supply:</b> {detail.estimatedTons} tons</div>
            <div><b>Signed Date:</b> {detail.signedDate}</div>
            <div><b>Status:</b> <StatusBadge status={detail.status} /></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
