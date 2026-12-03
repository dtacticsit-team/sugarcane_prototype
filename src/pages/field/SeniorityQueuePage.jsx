import React, { useMemo, useState } from 'react';
import { ListOrdered, CalendarPlus, AlertTriangle } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function SeniorityQueuePage() {
  const { dataState, addRecord, updateRecord, addToast, navigateTo } = usePrototype();
  const [selectedSen, setSelectedSen] = useState(null);
  const [modalMode, setModalMode] = useState(null); // 'schedule' | 'early'
  const [scheduledDate, setScheduledDate] = useState('2026-12-03');
  const [batchId, setBatchId] = useState('BAT-001');
  const [reason, setReason] = useState('');

  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const hoBySen = useMemo(() => Object.fromEntries(dataState.harvestOrders.map((h) => [h.seniorityId, h])), [dataState.harvestOrders]);

  const rows = useMemo(() => {
    return [...dataState.seniority]
      .sort((a, b) => a.originalRank - b.originalRank)
      .map((s) => {
        const ho = hoBySen[s.id];
        return {
          ...s,
          fieldCode: fieldMap[s.fieldId]?.code || '—',
          acres: fieldMap[s.fieldId]?.acres || 0,
          farmerName: farmerMap[s.farmerId]?.name || '—',
          villageName: villageMap[s.villageId]?.name || '—',
          maturityLabel: s.maturityEligible ? 'Eligible' : 'Immature',
          scheduleStatus: ho?.status || 'Queued',
          harvestOrder: ho || null,
        };
      });
  }, [dataState.seniority, fieldMap, farmerMap, villageMap, hoBySen]);

  const openSchedule = (row) => {
    setSelectedSen(row);
    setScheduledDate('2026-12-03');
    setBatchId(dataState.cuttingBatches[0]?.id || 'BAT-001');
    setReason('');
    setModalMode(row.maturityEligible ? 'schedule' : 'early');
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!selectedSen) return;
    if (modalMode === 'early' && reason.trim().length < 8) {
      addToast('Documented business reason (min 8 chars) is required for an early exception.', 'amber');
      return;
    }

    if (selectedSen.harvestOrder) {
      updateRecord('harvestOrders', selectedSen.harvestOrder.id, {
        status: modalMode === 'early' ? 'Early Request' : 'Scheduled',
        scheduledDate,
        cuttingBatchId: batchId,
        earlyException: modalMode === 'early' ? true : selectedSen.harvestOrder.earlyException,
        exceptionReason: modalMode === 'early' ? reason.trim() : selectedSen.harvestOrder.exceptionReason,
      });
    } else {
      const hoId = nextSequentialId(dataState.harvestOrders, 'HO', 4);
      addRecord('harvestOrders', {
        id: hoId,
        orderNo: `HO-2026-${1000 + dataState.harvestOrders.length + 1}`,
        seniorityId: selectedSen.id,
        fieldId: selectedSen.fieldId,
        farmerId: selectedSen.farmerId,
        villageId: selectedSen.villageId,
        agreementId: selectedSen.agreementId,
        cuttingBatchId: modalMode === 'schedule' ? batchId : null,
        scheduledDate,
        status: modalMode === 'early' ? 'Early Request' : 'Scheduled',
        earlyException: modalMode === 'early',
        priorityException: false,
        exceptionReason: modalMode === 'early' ? reason.trim() : '',
        approvedByUserId: modalMode === 'schedule' ? 'USR-001' : null,
        isDemo: true,
      });
    }
    addToast(
      modalMode === 'early'
        ? `Early harvest request submitted for Rank #${selectedSen.originalRank} (original seniority unchanged).`
        : `Harvest scheduled for Rank #${selectedSen.originalRank} (${selectedSen.fieldCode}).`
    );
    setModalMode(null);
  };

  const columns = [
    { key: 'originalRank', label: 'Original Rank', sortable: true, render: (r) => <b>#{r.originalRank}</b> },
    {
      key: 'farmerName',
      label: 'Farmer & Field',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {r.fieldCode} · {r.villageName} ({r.acres} ac)
          </div>
        </div>
      ),
    },
    { key: 'permittedHarvestDate', label: 'Permitted Date', sortable: true },
    { key: 'maturityLabel', label: 'Maturity Eligibility', render: (r) => <StatusBadge status={r.maturityLabel} /> },
    { key: 'scheduleStatus', label: 'Operational Schedule', render: (r) => <StatusBadge status={r.scheduleStatus} /> },
    {
      key: 'actions',
      label: 'Action',
      render: (r) => (
        <button
          type="button"
          className={`btn small ${r.maturityEligible ? 'primary' : 'secondary'}`}
          onClick={(e) => {
            e.stopPropagation();
            openSchedule(r);
          }}
        >
          {r.maturityEligible ? (
            <>
              <CalendarPlus size={12} /> Schedule
            </>
          ) : (
            <>
              <AlertTriangle size={12} /> Request Early
            </>
          )}
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FIELD OPERATIONS · STEP 7 OF WORKFLOW"
        title="Protected Seniority Queue"
        subtitle={`Configurable Rule Mode: ${dataState.dashboardConfig.seniorityRuleMode}. Original seniority rank is immutable when operational scheduling changes.`}
        actions={
          <button type="button" className="btn secondary" onClick={() => navigateTo('field.early_harvest')}>
            View Exception Approvals
          </button>
        }
      />

      <ComplianceBanner
        title="Three Independent Concepts: (1) Original Seniority · (2) Crop Maturity · (3) Harvest Schedule"
        description="Scheduling an eligible plot or approving an early-harvest exception creates/updates a Harvest Order without ever altering the farmer's original seniority rank."
        pillText="SENIORITY PROTECTED"
      />

      <div className="kpi-grid">
        <KpiCard label="Total in Seniority Queue" value={formatIN(rows.length)} icon={ListOrdered} tone="green" footerLeft="Original rank preserved" />
        <KpiCard label="Maturity Eligible" value={formatIN(rows.filter((r) => r.maturityEligible).length)} icon={ListOrdered} tone="green" footerLeft="Ready for harvest order" />
        <KpiCard label="Immature (Protected)" value={formatIN(rows.filter((r) => !r.maturityEligible).length)} icon={AlertTriangle} tone="amber" footerLeft="Requires early exception" />
        <KpiCard label="Scheduled / Completed" value={formatIN(rows.filter((r) => ['Scheduled', 'Weighed', 'Completed', 'In Transit'].includes(r.scheduleStatus)).length)} icon={CalendarPlus} tone="blue" footerLeft="Operational schedule" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search rank, farmer, field, village…"
          searchKeys={['originalRank', 'farmerName', 'fieldCode', 'villageName', 'scheduleStatus']}
          filters={[
            { key: 'maturityLabel', label: 'Maturity', options: ['Eligible', 'Immature'] },
            { key: 'scheduleStatus', label: 'Schedule', options: ['Queued', 'Scheduled', 'Pending Approval', 'Early Request', 'In Transit', 'Weighed', 'Completed', 'Held'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(modalMode && selectedSen)}
        onClose={() => setModalMode(null)}
        kicker={modalMode === 'early' ? 'EARLY HARVEST EXCEPTION' : 'OPERATIONAL SCHEDULE'}
        title={
          modalMode === 'early'
            ? `Request Early Harvest · Rank #${selectedSen?.originalRank}`
            : `Schedule Harvest · Rank #${selectedSen?.originalRank}`
        }
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="sen-action-form" className="btn primary">
              {modalMode === 'early' ? 'Submit Exception Request' : 'Save Harvest Schedule'}
            </button>
          </>
        }
      >
        <form id="sen-action-form" onSubmit={handleConfirm} className="form-grid">
          <div className="form-field full">
            <div className="target-card">
              <b>{selectedSen?.farmerName} · {selectedSen?.fieldCode}</b>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Original Seniority: #{selectedSen?.originalRank} (will remain #{selectedSen?.originalRank}) · Permitted Date: {selectedSen?.permittedHarvestDate}
              </div>
            </div>
          </div>
          <label className="form-field">
            Target Harvest Date
            <input type="date" required value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
          </label>
          <label className="form-field">
            Cutting Batch
            <select value={batchId} onChange={(e) => setBatchId(e.target.value)}>
              {dataState.cuttingBatches.map((b) => (
                <option key={b.id} value={b.id}>{b.batchCode} ({b.mukadamName})</option>
              ))}
            </select>
          </label>
          {modalMode === 'early' && (
            <label className="form-field full">
              Documented Exception Reason * (min 8 characters)
              <textarea
                rows={3}
                required
                minLength={8}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Canal seepage / pest damage / road closure…"
              />
            </label>
          )}
        </form>
      </Modal>
    </div>
  );
}
