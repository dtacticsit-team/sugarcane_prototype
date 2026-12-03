import React, { useMemo, useState } from 'react';
import { ShieldAlert, CheckCircle2, PauseCircle } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { ComplianceBanner } from '../../components/ui/ComplianceBanner';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';

export function EarlyHarvestPage() {
  const { dataState, updateRecord, addToast, activeRole } = usePrototype();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionType, setActionType] = useState('approve');
  const [reason, setReason] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-03');

  const farmerMap = useMemo(() => Object.fromEntries(dataState.farmers.map((f) => [f.id, f])), [dataState.farmers]);
  const fieldMap = useMemo(() => Object.fromEntries(dataState.fields.map((f) => [f.id, f])), [dataState.fields]);
  const villageMap = useMemo(() => Object.fromEntries(dataState.villages.map((v) => [v.id, v])), [dataState.villages]);
  const senMap = useMemo(() => Object.fromEntries(dataState.seniority.map((s) => [s.id, s])), [dataState.seniority]);
  const userMap = useMemo(() => Object.fromEntries(dataState.users.map((u) => [u.id, u])), [dataState.users]);

  const rows = useMemo(() => {
    return dataState.harvestOrders
      .filter((h) => h.earlyException || h.priorityException || ['Pending Approval', 'Early Request', 'Held'].includes(h.status))
      .map((h) => ({
        ...h,
        farmerName: farmerMap[h.farmerId]?.name || '—',
        fieldCode: fieldMap[h.fieldId]?.code || '—',
        villageName: villageMap[h.villageId]?.name || '—',
        originalRank: senMap[h.seniorityId]?.originalRank || '—',
        approvedByName: h.approvedByUserId ? userMap[h.approvedByUserId]?.name : 'Awaiting GM/DGM',
      }));
  }, [dataState.harvestOrders, farmerMap, fieldMap, villageMap, senMap, userMap]);

  const openAction = (row, type) => {
    setSelectedOrder(row);
    setActionType(type);
    setReason(row.exceptionReason || '');
    setScheduledDate(row.scheduledDate || '2026-12-03');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    if (reason.trim().length < 8) {
      addToast('Please provide an audit reason of at least 8 characters.', 'amber');
      return;
    }
    const nextStatus = actionType === 'hold' ? 'Held' : 'Scheduled';
    updateRecord('harvestOrders', selectedOrder.id, {
      status: nextStatus,
      scheduledDate,
      exceptionReason: reason.trim(),
      approvedByUserId: 'USR-001',
    });
    addToast(`Order ${selectedOrder.orderNo} updated to ${nextStatus} with audit note (${activeRole.label}).`);
    setSelectedOrder(null);
  };

  const columns = [
    { key: 'orderNo', label: 'Order No', sortable: true },
    { key: 'originalRank', label: 'Orig. Seniority', render: (r) => <b>#{r.originalRank}</b> },
    {
      key: 'farmerName',
      label: 'Farmer & Field',
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.farmerName}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.fieldCode} · {r.villageName}</div>
        </div>
      ),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'exceptionReason', label: 'Audit Reason', render: (r) => <span style={{ maxWidth: 260, display: 'inline-block', whiteSpace: 'normal' }}>{r.exceptionReason || 'Standard queue approval'}</span> },
    { key: 'approvedByName', label: 'Reviewer' },
    {
      key: 'actions',
      label: 'Decision',
      render: (r) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn small primary" onClick={() => openAction(r, 'approve')}>
            <CheckCircle2 size={12} /> Approve
          </button>
          <button type="button" className="btn small secondary" onClick={() => openAction(r, 'hold')}>
            <PauseCircle size={12} /> Hold
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="FIELD OPERATIONS · EXCEPTION AUDIT"
        title="Early Harvest Requests & Approvals"
        subtitle="Documented exception queue for immature plots or priority overrides. Original seniority rank is never overwritten."
      />

      <ComplianceBanner
        variant="warning"
        title="Audited Exception Governance"
        description="Every approval or hold requires a mandatory business reason (minimum 8 characters) and records the reviewer while preserving original seniority."
        pillText="AUDIT LOGGED"
      />

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search order no, farmer, village, reason…"
          searchKeys={['orderNo', 'farmerName', 'fieldCode', 'villageName', 'exceptionReason']}
          filters={[{ key: 'status', label: 'Status', options: ['Early Request', 'Pending Approval', 'Held', 'Scheduled'] }]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        kicker="EXCEPTION DECISION"
        title={`${actionType === 'hold' ? 'Place Order on Hold' : 'Approve & Schedule Exception'} · ${selectedOrder?.orderNo}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setSelectedOrder(null)}>Cancel</button>
            <button type="submit" form="exception-form" className="btn primary">Confirm Decision</button>
          </>
        }
      >
        <form id="exception-form" onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
              <ShieldAlert size={16} style={{ color: 'var(--amber-text)' }} />
              <span>Original Seniority Rank <b>#{selectedOrder?.originalRank}</b> will remain preserved.</span>
            </div>
          </div>
          {actionType === 'approve' && (
            <label className="form-field full">
              Authorized Harvest Date
              <input type="date" required value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
            </label>
          )}
          <label className="form-field full">
            Audit Reason * (min 8 characters)
            <textarea rows={3} required minLength={8} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
