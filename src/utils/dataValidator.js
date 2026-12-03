const round2 = (n) => Math.round(Number(n) * 100) / 100;
const round0 = (n) => Math.round(Number(n));

/**
 * Validates referential integrity and business-rule calculations across all 23 JSON datasets.
 * Never silently mutates or repairs source village master data.
 */
export function validateDatasets(data) {
  const errors = [];
  const warnings = [];

  const checkUniqueIds = (collectionName, items) => {
    const seen = new Set();
    for (const item of items || []) {
      if (!item?.id) {
        errors.push(`[${collectionName}] Record missing unique "id".`);
        continue;
      }
      if (seen.has(item.id)) {
        errors.push(`[${collectionName}] Duplicate ID detected: ${item.id}`);
      }
      seen.add(item.id);
      if (item.isDemo !== true) {
        warnings.push(`[${collectionName}] Record ${item.id} is missing isDemo: true marker.`);
      }
    }
    return seen;
  };

  const divisionIds = checkUniqueIds('divisions', data.divisions);
  const villageIds = checkUniqueIds('villages', data.villages);
  const userIds = checkUniqueIds('users', data.users);
  const farmerIds = checkUniqueIds('farmers', data.farmers);
  const fieldIds = checkUniqueIds('fields', data.fields);
  const agreementIds = checkUniqueIds('agreements', data.agreements);
  checkUniqueIds('cultivation', data.cultivation);
  checkUniqueIds('inspections', data.inspections);
  const seniorityIds = checkUniqueIds('seniority', data.seniority);
  const harvestOrderIds = checkUniqueIds('harvestOrders', data.harvestOrders);
  const batchIds = checkUniqueIds('cuttingBatches', data.cuttingBatches);
  const vehicleIds = checkUniqueIds('vehicles', data.vehicles);
  const tripSheetIds = checkUniqueIds('tripSheets', data.tripSheets);
  const gateEntryIds = checkUniqueIds('gateEntries', data.gateEntries);
  checkUniqueIds('weighments', data.weighments);
  checkUniqueIds('caneYard', data.caneYard);
  checkUniqueIds('crushing', data.crushing);
  checkUniqueIds('payments', data.payments);
  checkUniqueIds('subsidies', data.subsidies);
  checkUniqueIds('maintenance', data.maintenance);
  checkUniqueIds('notifications', data.notifications);

  const requireFk = (collection, recId, field, validSet, targetName) => {
    if (!field || !validSet.has(field)) {
      errors.push(`[${collection}] ${recId}: Missing or invalid ${targetName} reference (${field ?? 'null'}).`);
    }
  };

  // Villages -> Divisions
  for (const v of data.villages || []) {
    requireFk('villages', v.id, v.divisionId, divisionIds, 'divisionId');
  }

  // Farmers -> Villages, Divisions, Officers
  for (const f of data.farmers || []) {
    requireFk('farmers', f.id, f.villageId, villageIds, 'villageId');
    requireFk('farmers', f.id, f.divisionId, divisionIds, 'divisionId');
    requireFk('farmers', f.id, f.officerId, userIds, 'officerId');
  }

  // Fields -> Farmers, Villages, Divisions
  for (const fld of data.fields || []) {
    requireFk('fields', fld.id, fld.farmerId, farmerIds, 'farmerId');
    requireFk('fields', fld.id, fld.villageId, villageIds, 'villageId');
    requireFk('fields', fld.id, fld.divisionId, divisionIds, 'divisionId');
  }

  // Agreements & Cultivation & Inspections -> Fields & Farmers
  for (const agr of data.agreements || []) {
    requireFk('agreements', agr.id, agr.farmerId, farmerIds, 'farmerId');
    requireFk('agreements', agr.id, agr.fieldId, fieldIds, 'fieldId');
    requireFk('agreements', agr.id, agr.villageId, villageIds, 'villageId');
  }
  for (const clt of data.cultivation || []) {
    requireFk('cultivation', clt.id, clt.fieldId, fieldIds, 'fieldId');
    requireFk('cultivation', clt.id, clt.farmerId, farmerIds, 'farmerId');
  }
  for (const ins of data.inspections || []) {
    requireFk('inspections', ins.id, ins.fieldId, fieldIds, 'fieldId');
    requireFk('inspections', ins.id, ins.farmerId, farmerIds, 'farmerId');
    requireFk('inspections', ins.id, ins.officerId, userIds, 'officerId');
  }

  // Seniority & Harvest Orders
  for (const sen of data.seniority || []) {
    requireFk('seniority', sen.id, sen.fieldId, fieldIds, 'fieldId');
    requireFk('seniority', sen.id, sen.farmerId, farmerIds, 'farmerId');
    requireFk('seniority', sen.id, sen.agreementId, agreementIds, 'agreementId');
  }
  for (const ho of data.harvestOrders || []) {
    requireFk('harvestOrders', ho.id, ho.seniorityId, seniorityIds, 'seniorityId');
    requireFk('harvestOrders', ho.id, ho.fieldId, fieldIds, 'fieldId');
    requireFk('harvestOrders', ho.id, ho.farmerId, farmerIds, 'farmerId');
    if (ho.cuttingBatchId) {
      requireFk('harvestOrders', ho.id, ho.cuttingBatchId, batchIds, 'cuttingBatchId');
    }
  }

  // Trip Sheets & Gate Entries
  for (const ts of data.tripSheets || []) {
    requireFk('tripSheets', ts.id, ts.harvestOrderId, harvestOrderIds, 'harvestOrderId');
    requireFk('tripSheets', ts.id, ts.fieldId, fieldIds, 'fieldId');
    requireFk('tripSheets', ts.id, ts.farmerId, farmerIds, 'farmerId');
    requireFk('tripSheets', ts.id, ts.cuttingBatchId, batchIds, 'cuttingBatchId');
    requireFk('tripSheets', ts.id, ts.vehicleId, vehicleIds, 'vehicleId');
  }
  for (const ge of data.gateEntries || []) {
    requireFk('gateEntries', ge.id, ge.tripSheetId, tripSheetIds, 'tripSheetId');
    requireFk('gateEntries', ge.id, ge.vehicleId, vehicleIds, 'vehicleId');
    requireFk('gateEntries', ge.id, ge.securityOfficerId, userIds, 'securityOfficerId');
  }

  // Weighments: FKs + Net = Gross - Tare + non-negative check
  for (const wb of data.weighments || []) {
    requireFk('weighments', wb.id, wb.gateEntryId, gateEntryIds, 'gateEntryId');
    requireFk('weighments', wb.id, wb.tripSheetId, tripSheetIds, 'tripSheetId');
    requireFk('weighments', wb.id, wb.harvestOrderId, harvestOrderIds, 'harvestOrderId');
    requireFk('weighments', wb.id, wb.fieldId, fieldIds, 'fieldId');
    requireFk('weighments', wb.id, wb.farmerId, farmerIds, 'farmerId');
    requireFk('weighments', wb.id, wb.vehicleId, vehicleIds, 'vehicleId');

    if (wb.grossWeightTons < 0 || wb.tareWeightTons < 0 || wb.netWeightTons < 0) {
      errors.push(`[weighments] ${wb.id}: Negative weight value detected.`);
    }
    if (wb.grossWeightTons < wb.tareWeightTons) {
      errors.push(`[weighments] ${wb.id}: Gross weight (${wb.grossWeightTons}) < Tare weight (${wb.tareWeightTons}).`);
    }
    const expectedNet = round2(wb.grossWeightTons - wb.tareWeightTons);
    if (Math.abs(wb.netWeightTons - expectedNet) > 0.02) {
      errors.push(`[weighments] ${wb.id}: Net weight (${wb.netWeightTons}) != Gross - Tare (${expectedNet}).`);
    }
  }

  // Cane Yard: Closing = Opening + Received - Crushed
  for (const yd of data.caneYard || []) {
    const expectedClosing = round2(yd.openingStockTons + yd.caneReceivedTons - yd.caneCrushedTons);
    if (Math.abs(yd.closingStockTons - expectedClosing) > 0.05) {
      errors.push(`[caneYard] ${yd.id}: Closing stock (${yd.closingStockTons}) != Opening + Received - Crushed (${expectedClosing}).`);
    }
    if (yd.closingStockTons < 0) {
      warnings.push(`[caneYard] ${yd.id}: Negative closing yard stock (${yd.closingStockTons} t).`);
    }
  }

  // Payments: Gross & Net Payable verification
  for (const pay of data.payments || []) {
    requireFk('payments', pay.id, pay.farmerId, farmerIds, 'farmerId');
    const expectedGross = round0(pay.eligibleNetTons * pay.caneRatePerTon);
    if (Math.abs(pay.grossPayable - expectedGross) > 2) {
      errors.push(`[payments] ${pay.id}: Gross payable (${pay.grossPayable}) != Net Tons × Rate (${expectedGross}).`);
    }
    const expectedNet = round0(pay.grossPayable - pay.advances - pay.deductions + pay.applicableSubsidies);
    if (Math.abs(pay.netPayable - expectedNet) > 2) {
      errors.push(`[payments] ${pay.id}: Net payable (${pay.netPayable}) != Gross - Advances - Deductions + Subsidies (${expectedNet}).`);
    }
  }

  // Subsidies & Maintenance
  for (const sub of data.subsidies || []) {
    requireFk('subsidies', sub.id, sub.farmerId, farmerIds, 'farmerId');
    requireFk('subsidies', sub.id, sub.fieldId, fieldIds, 'fieldId');
  }
  for (const mnt of data.maintenance || []) {
    requireFk('maintenance', mnt.id, mnt.assignedUserId, userIds, 'assignedUserId');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    checkedAt: new Date().toISOString(),
  };
}
