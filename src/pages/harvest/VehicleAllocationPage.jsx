import React, { useMemo, useState } from 'react';
import { Truck, Plus, Pencil, Wrench } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { DataTable } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { nextSequentialId } from '../../utils/idGenerator';
import { formatIN } from '../../config/i18n';

export function VehicleAllocationPage() {
  const { dataState, addRecord, updateRecord, addToast } = usePrototype();
  const [modalMode, setModalMode] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({
    regNo: '',
    vehicleType: 'Truck (10-Wheeler)',
    capacityTons: '22',
    driverName: '',
    driverPhone: '',
    transporterName: 'Cauvery Cane Transporters',
    status: 'Active',
  });

  const rows = useMemo(() => {
    return dataState.vehicles.map((v) => ({
      ...v,
      activeTrips: dataState.tripSheets.filter((t) => t.vehicleId === v.id && t.status !== 'Completed').length,
      totalTrips: dataState.tripSheets.filter((t) => t.vehicleId === v.id).length,
    }));
  }, [dataState.vehicles, dataState.tripSheets]);

  const openCreate = () => {
    setForm({
      regNo: 'KA-11-B-',
      vehicleType: 'Truck (10-Wheeler)',
      capacityTons: '22',
      driverName: '',
      driverPhone: '',
      transporterName: 'Cauvery Cane Transporters',
      status: 'Active',
    });
    setSelectedId(null);
    setModalMode('create');
  };

  const openEdit = (row) => {
    setForm({
      regNo: row.regNo,
      vehicleType: row.vehicleType,
      capacityTons: String(row.capacityTons),
      driverName: row.driverName,
      driverPhone: row.driverPhone,
      transporterName: row.transporterName,
      status: row.status,
    });
    setSelectedId(row.id);
    setModalMode('edit');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.regNo.trim() || !form.driverName.trim()) {
      addToast('Registration number and driver name are required.', 'amber');
      return;
    }
    const payload = {
      regNo: form.regNo.trim().toUpperCase(),
      vehicleType: form.vehicleType,
      capacityTons: Math.max(5, Number(form.capacityTons) || 18),
      driverName: form.driverName.trim(),
      driverPhone: form.driverPhone.trim(),
      transporterName: form.transporterName.trim(),
      status: form.status,
    };

    if (modalMode === 'create') {
      const id = nextSequentialId(dataState.vehicles, 'VEH', 3);
      addRecord('vehicles', { id, ...payload, isDemo: true });
      addToast(`Vehicle ${payload.regNo} added. Available in Trip Sheet Generation.`);
    } else if (modalMode === 'edit' && selectedId) {
      updateRecord('vehicles', selectedId, payload);
      addToast(`Vehicle ${payload.regNo} updated.`);
    }
    setModalMode(null);
  };

  const columns = [
    {
      key: 'regNo',
      label: 'Vehicle Reg No',
      sortable: true,
      render: (r) => (
        <div>
          <b style={{ color: 'var(--text-heading)' }}>{r.regNo}</b>
          <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.id} · {r.vehicleType}</div>
        </div>
      ),
    },
    { key: 'capacityTons', label: 'Capacity', sortable: true, render: (r) => `${r.capacityTons} t` },
    { key: 'driverName', label: 'Driver', sortable: true },
    { key: 'driverPhone', label: 'Phone' },
    { key: 'transporterName', label: 'Transporter', sortable: true },
    { key: 'activeTrips', label: 'Active Trips', sortable: true },
    { key: 'totalTrips', label: 'Total Trips', sortable: true },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Edit',
      render: (r) => (
        <button type="button" className="icon-btn" onClick={() => openEdit(r)}>
          <Pencil size={15} />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="HARVEST & TRANSPORT · FLEET DISPATCH"
        title="Vehicle Allocation"
        subtitle="Transport fleet master linked to Trip Sheets, Security Gate Entries, and Weighbridge Tare profiles."
        actions={
          <button type="button" className="btn primary" onClick={openCreate}>
            <Plus size={15} /> Register Vehicle
          </button>
        }
      />

      <div className="kpi-grid">
        <KpiCard label="Registered Vehicles" value={formatIN(rows.length)} icon={Truck} tone="green" footerLeft="Total fleet" />
        <KpiCard label="Active Fleet" value={formatIN(rows.filter((r) => r.status === 'Active').length)} icon={Truck} tone="blue" footerLeft="Ready for trip sheets" />
        <KpiCard label="Under Maintenance" value={formatIN(rows.filter((r) => r.status === 'Maintenance').length)} icon={Wrench} tone="amber" footerLeft="Workshop hold" />
        <KpiCard label="Active Transit Trips" value={formatIN(rows.reduce((s, r) => s + r.activeTrips, 0))} icon={Truck} tone="green" footerLeft="Currently dispatched" />
      </div>

      <section className="panel">
        <DataTable
          columns={columns}
          rows={rows}
          searchPlaceholder="Search reg no, driver, transporter…"
          searchKeys={['id', 'regNo', 'vehicleType', 'driverName', 'transporterName']}
          filters={[
            { key: 'vehicleType', label: 'Type', options: ['Truck (10-Wheeler)', 'Tractor-Trailer', 'Tipper'] },
            { key: 'status', label: 'Status', options: ['Active', 'Maintenance'] },
          ]}
          pageSize={10}
        />
      </section>

      <Modal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        kicker="VEHICLE MASTER"
        title={modalMode === 'create' ? 'Register Vehicle (Demo)' : `Edit Vehicle · ${selectedId}`}
        footer={
          <>
            <button type="button" className="btn secondary" onClick={() => setModalMode(null)}>Cancel</button>
            <button type="submit" form="vehicle-form" className="btn primary">Save Vehicle</button>
          </>
        }
      >
        <form id="vehicle-form" onSubmit={handleSave} className="form-grid">
          <label className="form-field">
            Registration No *
            <input type="text" required value={form.regNo} onChange={(e) => setForm({ ...form, regNo: e.target.value })} />
          </label>
          <label className="form-field">
            Vehicle Type
            <select value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}>
              <option value="Truck (10-Wheeler)">Truck (10-Wheeler)</option>
              <option value="Tractor-Trailer">Tractor-Trailer</option>
              <option value="Tipper">Tipper</option>
            </select>
          </label>
          <label className="form-field">
            Capacity (tons)
            <input type="number" min="4" value={form.capacityTons} onChange={(e) => setForm({ ...form, capacityTons: e.target.value })} />
          </label>
          <label className="form-field">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="Active">Active</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </label>
          <label className="form-field">
            Driver Name *
            <input type="text" required value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} />
          </label>
          <label className="form-field">
            Driver Phone
            <input type="tel" value={form.driverPhone} onChange={(e) => setForm({ ...form, driverPhone: e.target.value })} />
          </label>
          <label className="form-field full">
            Transporter
            <input type="text" value={form.transporterName} onChange={(e) => setForm({ ...form, transporterName: e.target.value })} />
          </label>
        </form>
      </Modal>
    </div>
  );
}
