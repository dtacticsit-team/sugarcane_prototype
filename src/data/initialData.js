import organization from './json/organization.json';
import users from './json/users.json';
import divisions from './json/divisions.json';
import villages from './json/villages.json';
import farmers from './json/farmers.json';
import fields from './json/fields.json';
import agreements from './json/agreements.json';
import cultivation from './json/cultivation.json';
import inspections from './json/inspections.json';
import seniority from './json/seniority.json';
import harvestOrders from './json/harvestOrders.json';
import cuttingBatches from './json/cuttingBatches.json';
import vehicles from './json/vehicles.json';
import tripSheets from './json/tripSheets.json';
import gateEntries from './json/gateEntries.json';
import weighments from './json/weighments.json';
import caneYard from './json/caneYard.json';
import crushing from './json/crushing.json';
import payments from './json/payments.json';
import subsidies from './json/subsidies.json';
import maintenance from './json/maintenance.json';
import notifications from './json/notifications.json';
import dashboardConfig from './json/dashboardConfig.json';

export function buildInitialDataState() {
  return structuredClone({
    organization,
    users,
    divisions,
    villages,
    farmers,
    fields,
    agreements,
    cultivation,
    inspections,
    seniority,
    harvestOrders,
    cuttingBatches,
    vehicles,
    tripSheets,
    gateEntries,
    weighments,
    caneYard,
    crushing,
    payments,
    subsidies,
    maintenance,
    notifications,
    dashboardConfig,
  });
}
