import React from 'react';
import { PrototypeProvider, usePrototype } from './context/PrototypeContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { RoleWorkspacePage } from './pages/RoleWorkspacePage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PermissionsPage } from './pages/PermissionsPage';
import { ConfigPage } from './pages/ConfigPage';

// Phase 3: Cane Management
import { FarmersPage } from './pages/cane/FarmersPage';
import { VillagesPage } from './pages/cane/VillagesPage';
import { FieldsPage } from './pages/cane/FieldsPage';
import { AgreementsPage } from './pages/cane/AgreementsPage';
import { CultivationPage } from './pages/cane/CultivationPage';

// Phase 4: Field Operations
import { EmployeeAssignmentsPage } from './pages/field/EmployeeAssignmentsPage';
import { FieldOfficerWorkspacePage } from './pages/field/FieldOfficerWorkspacePage';
import { InspectionsPage } from './pages/field/InspectionsPage';
import { CropMaturityPage } from './pages/field/CropMaturityPage';
import { SeniorityQueuePage } from './pages/field/SeniorityQueuePage';
import { EarlyHarvestPage } from './pages/field/EarlyHarvestPage';

// Phase 5: Harvest & Transport
import { CuttingBatchesPage } from './pages/harvest/CuttingBatchesPage';
import { CuttingOrdersPage } from './pages/harvest/CuttingOrdersPage';
import { VehicleAllocationPage } from './pages/harvest/VehicleAllocationPage';
import { TripSheetsPage } from './pages/harvest/TripSheetsPage';

// Phase 6: Factory Operations
import { GateEntryPage } from './pages/factory/GateEntryPage';
import { WeighbridgePage } from './pages/factory/WeighbridgePage';
import { CaneYardPage } from './pages/factory/CaneYardPage';
import { CrushingPage } from './pages/factory/CrushingPage';
import { ProductionEntryPage } from './pages/factory/ProductionEntryPage';
import { MaintenancePage } from './pages/factory/MaintenancePage';

// Phase 7: Accounts & Payments
import { PaymentsPage } from './pages/accounts/PaymentsPage';
import { CuttingChargesPage } from './pages/accounts/CuttingChargesPage';
import { AdvancesDeductionsPage } from './pages/accounts/AdvancesDeductionsPage';
import { SubsidiesPage } from './pages/accounts/SubsidiesPage';

// Phase 8: Reports & Admin Masters
import { ReportsPage } from './pages/reports/ReportsPage';
import { EmployeesAdminPage } from './pages/admin/EmployeesAdminPage';
import { MastersAdminPage } from './pages/admin/MastersAdminPage';

function PageRouter() {
  const { activePage } = usePrototype();

  if (activePage.startsWith('reports.')) {
    return <ReportsPage reportType={activePage} />;
  }

  switch (activePage) {
    // Overview
    case 'overview.dashboard':
      return <DashboardPage />;
    case 'overview.workspace':
      return <RoleWorkspacePage />;
    case 'overview.notifications':
      return <NotificationsPage />;

    // Cane Management
    case 'cane.farmers':
      return <FarmersPage />;
    case 'cane.villages':
      return <VillagesPage />;
    case 'cane.fields':
      return <FieldsPage />;
    case 'cane.agreements':
      return <AgreementsPage />;
    case 'cane.cultivation':
      return <CultivationPage />;

    // Field Operations
    case 'field.assignments':
      return <EmployeeAssignmentsPage />;
    case 'field.officer_workspace':
      return <FieldOfficerWorkspacePage />;
    case 'field.inspections':
      return <InspectionsPage />;
    case 'field.maturity':
      return <CropMaturityPage />;
    case 'field.seniority':
      return <SeniorityQueuePage />;
    case 'field.early_harvest':
      return <EarlyHarvestPage />;

    // Harvest & Transport
    case 'harvest.batches':
      return <CuttingBatchesPage mode="batches" />;
    case 'harvest.labour':
      return <CuttingBatchesPage mode="labour" />;
    case 'harvest.orders':
      return <CuttingOrdersPage />;
    case 'harvest.vehicles':
      return <VehicleAllocationPage />;
    case 'harvest.trip_sheets':
      return <TripSheetsPage mode="trips" />;
    case 'harvest.history':
      return <TripSheetsPage mode="history" />;

    // Factory Operations
    case 'factory.gate':
      return <GateEntryPage />;
    case 'factory.weighbridge':
      return <WeighbridgePage />;
    case 'factory.yard':
      return <CaneYardPage />;
    case 'factory.crushing':
      return <CrushingPage />;
    case 'factory.production':
      return <ProductionEntryPage />;
    case 'factory.maintenance':
      return <MaintenancePage />;

    // Accounts & Payments
    case 'accounts.statements':
      return <PaymentsPage mode="statements" />;
    case 'accounts.cutting_charges':
      return <CuttingChargesPage />;
    case 'accounts.advances':
      return <AdvancesDeductionsPage mode="advances" />;
    case 'accounts.deductions':
      return <AdvancesDeductionsPage mode="deductions" />;
    case 'accounts.subsidies':
      return <SubsidiesPage />;
    case 'accounts.history':
      return <PaymentsPage mode="history" />;

    // Administration
    case 'admin.employees':
      return <EmployeesAdminPage />;
    case 'admin.roles':
    case 'admin.permissions':
      return <PermissionsPage />;
    case 'admin.masters':
      return <MastersAdminPage />;
    case 'admin.config':
      return <ConfigPage />;

    default:
      return <DashboardPage />;
  }
}

export default function App() {
  return (
    <PrototypeProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
    </PrototypeProvider>
  );
}
