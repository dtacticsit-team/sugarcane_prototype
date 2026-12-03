import React, { useMemo, useState } from 'react';
import { ShieldCheck, Plus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { SearchableSelect } from '../../components/ui/SearchableSelect';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function GateEntryPage() {
  const { dataState, addRecord, updateRecord, updateStatus, addToast, navigateTo } = usePrototype();
  const [modalOpen, setModalOpen] = useState(false);
  const [tripSheetId, setTripSheetId] = useState('');
  const [securityOfficerId, setSecurityOfficerId] = useState('USR-017');

  const tsMap = useMemo(() => Object.fromEntries(dataState.tripSheets.map((t) => [t.id, t])), [dataState.tripSheets]);
  const vehicleMap = useMemo(() => Object.fromEntries(dataState.vehicles.map((v) => [v.id, v])), [dataState.vehicles]);
  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const userMap = useMemo(() => Object.fromEntries(dataState.users.map((u) => [u.id, u])), [dataState.users]);
  const securityOfficers = useMemo(() => dataState.users.filter((u) => u.roleId === 'security_officer'), [dataState.users]);

  const unenteredTrips = useMemo(() => {
    const enteredSet = new Set(dataState.gateEntries.map((g) => g.tripSheetId));
    return dataState.tripSheets.filter((t) => !enteredSet.has(t.id));
  }, [dataState.tripSheets, dataState.gateEntries]);

  const rows = useMemo(() => {
    return dataState.gateEntries.map((ge) => {
      const ts = tsMap[ge.tripSheetId];
      return {
        ...ge,
        tripNo: ts?.tripNo || ge.tripSheetId,
        vehicleReg: vehicleMap[ge.vehicleId]?.regNo || '—',
        farmerName: farmerMap[ts?.farmerId]?.name || '—',
        villageName: villageMap[ts?.villageId]?.name || '—',
        officerName: userMap[ge.securityOfficerId]?.name || '—',
      };
    });
  }, [dataState.gateEntries, tsMap, vehicleMap, farmerMap, villageMap, userMap]);

  const openCreate = () => {
    setTripSheetId(unenteredTrips[0]?.id || dataState.tripSheets[0]?.id || '');
    setSecurityOfficerId(securityOfficers[0]?.id || 'USR-017');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const ts = tsMap[tripSheetId];
    if (!ts) {
      addToast('Select a valid Trip Sheet.', 'amber');
      return;
    }
    const id = nextSequentialId(dataState.gateEntries, 'GE', 4);
    const tokenNo = `GT-${id.replace('GE-', '')}`;
    const now = new Date();
    const entryTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entryDate = dataState.dashboardConfig?.referenceDate || now.toISOString().slice(0, 10);

    addRecord('gateEntries', {
      id,
      tokenNo,
      tripSheetId: ts.id,
      vehicleId: ts.vehicleId,
      securityOfficerId,
      entryDate,
      entryTime,
      status: 'Waiting Weighment',
      isDemo: true,
    });
    updateRecord('tripSheets', ts.id, { status: 'At Weighbridge' });
    addToast(`Gate Token ${tokenNo} issued. Vehicle queued for Weighbridge.`);
    setModalOpen(false);
  };

  const columns = [
    { key: 'tokenNo', label: 'Gate Token', sortable: true, render: (r) => <b>{r.tokenNo}</b> },
    { key: 'tripNo', label: 'Trip Sheet', sortable: true },
    { key: 'vehicleReg', label: 'Vehicle', sortable: true },
    {
      key: 'farmerName',
      label: 'Farmer & Village',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.villageName}</div>
        </div>
      ),
    },
    { key: 'entryDate', label: 'Date', sortable: true },
    { key: 'entryTime', label: 'Time' },
    { key: 'officerName', label: 'Security Officer' },
    { key: 'status', label: 'Gate Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Action',
      render: (r) =>
        r.status === 'At Gate' ? (
          <button
            type="button"
            className="btn small secondary"
            onClick={() => {
              updateStatus('gateEntries', r.id, 'Waiting Weighment');
              addToast(`${r.tokenNo} cleared to Weighbridge queue.`);
            }}
          >
            <CheckCircle2 size={12} /> Send to Weighbridge
          </button>
        ) : (
          <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
            {r.status === 'Waiting Weighment' ? 'Queued at WB' : 'Cleared'}
          </span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FACTORY OPERATIONS · STEP 12 OF WORKFLOW"
        title="Security Gate Entry"
        subtitle="Verify field Trip Sheets at the factory cane gate, issue inward tokens, and queue vehicles for Weighbridge."
        actions={
          <>
            <button type="button" className="btn secondary" onClick={() => navigateTo('factory.weighbridge')}>
              Weighbridge <ArrowRight size={15} />
            </button>
            <button type="button" className="btn primary" onClick={openCreate}>
              <Plus size={15} /> Log Gate Arrival
            </button>
          </>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Total Gate Entries" value={formatIN(rows.length)} icon={ShieldCheck} tone="green" footerLeft="All inward tokens" />
        <KpiCard label="At Gate" value={formatIN(rows.filter((r) => r.status === 'At Gate').length)} icon={ShieldCheck} tone="amber" footerLeft="Awaiting clearance" />
        <KpiCard label="Waiting Weighment" value={formatIN(rows.filter((r) => r.status === 'Waiting Weighment').length)} icon={ShieldCheck} tone="blue" footerLeft="In weighbridge queue" />
        <KpiCard label="Unentered Trip Sheets" value={formatIN(unenteredTrips.length)} icon={ShieldCheck} tone="amber" footerLeft="Expected arrivals" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search gate token, trip sheet, vehicle, farmer…"
          searchKeys={['tokenNo', 'tripNo', 'vehicleReg', 'farmerName', 'villageName']}
          filters={[{ key: 'status', label: 'Status', options: ['At Gate', 'Waiting Weighment', 'Weighed'] }]}
          pageSize={10}
        />
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        kicker="SECURITY GATE ENTRY"
        title="Verify Trip Sheet & Issue Gate Token (Demo)"
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="gate-form" className="btn primary">Issue Gate Token</button>
          </>
        }
      >
        <form id="gate-form" onSubmit={handleSave} className="form-grid">
          <div className="form-field full">
            <span>Search Trip Sheet *</span>
            <SearchableSelect
              value={tripSheetId}
              onChange={setTripSheetId}
              options={(unenteredTrips.length ? unenteredTrips : dataState.tripSheets).map((t) => ({
                value: t.id,
                label: `${t.tripNo} · ${vehicleMap[t.vehicleId]?.regNo || ''}`,
                sublabel: `${farmerMap[t.farmerId]?.name || ''} · ${villageMap[t.villageId]?.name || ''} (${t.status})`,
              }))}
            />
          </div>
          <label className="form-field full">
            Security Officer
            <select value={securityOfficerId} onChange={(e) => setSecurityOfficerId(e.target.value)}>
              {securityOfficers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        </form>
      </Modal>
    </div>
  );
}
