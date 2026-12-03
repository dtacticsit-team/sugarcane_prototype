const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const round0 = (n) => Math.round(Number(n) || 0);

export function computeWeighmentNet(grossWeightTons, tareWeightTons) {
  return round2((Number(grossWeightTons) || 0) - (Number(tareWeightTons) || 0));
}

export function computeYardClosing(openingStockTons, caneReceivedTons, caneCrushedTons) {
  return round2(
    (Number(openingStockTons) || 0) + (Number(caneReceivedTons) || 0) - (Number(caneCrushedTons) || 0)
  );
}

export function computePaymentStatement({
  eligibleNetTons = 0,
  caneRatePerTon = 3150,
  cuttingRatePerTon = 450,
  advances = 0,
  otherDeductions = 0,
  applicableSubsidies = 0,
}) {
  const grossPayable = round0(eligibleNetTons * caneRatePerTon);
  const cuttingCharges = round0(eligibleNetTons * cuttingRatePerTon);
  const deductions = round0(cuttingCharges + Number(otherDeductions || 0));
  const netPayable = round0(grossPayable - Number(advances || 0) - deductions + Number(applicableSubsidies || 0));
  return { grossPayable, cuttingCharges, deductions, netPayable };
}

export function getFarmerSummary(state, farmerId) {
  const farmer = state.farmers.find((f) => f.id === farmerId);
  if (!farmer) return null;
  const village = state.villages.find((v) => v.id === farmer.villageId);
  const division = state.divisions.find((d) => d.id === farmer.divisionId);
  const farmerFields = state.fields.filter((f) => f.farmerId === farmerId);
  const totalAcres = round2(farmerFields.reduce((s, f) => s + Number(f.acres || 0), 0));
  const farmerAgreements = state.agreements.filter((a) => a.farmerId === farmerId);
  const totalDeliveredTons = round2(
    state.weighments
      .filter((w) => w.farmerId === farmerId)
      .reduce((s, w) => s + Number(w.netWeightTons || 0), 0)
  );
  const farmerPayments = state.payments.filter((p) => p.farmerId === farmerId);
  const pendingBalanceInr = farmerPayments
    .filter((p) => p.status === 'Pending')
    .reduce((s, p) => s + Number(p.netPayable || 0), 0);

  return {
    ...farmer,
    villageName: village?.name || '—',
    divisionName: division?.name || '—',
    totalFields: farmerFields.length,
    totalAcres,
    agreementCount: farmerAgreements.length,
    agreementStatus: farmerAgreements.length > 0 ? farmerAgreements[0].status : 'No Agreement',
    totalDeliveredTons,
    pendingBalanceInr,
  };
}

export function getFieldDetails(state, fieldId) {
  const field = state.fields.find((f) => f.id === fieldId);
  if (!field) return null;
  const farmer = state.farmers.find((f) => f.id === field.farmerId);
  const village = state.villages.find((v) => v.id === field.villageId);
  const division = state.divisions.find((d) => d.id === field.divisionId);
  const cultivation = state.cultivation.find((c) => c.fieldId === fieldId);
  const inspectionHistory = state.inspections.filter((i) => i.fieldId === fieldId);
  const seniority = state.seniority.find((s) => s.fieldId === fieldId);
  const agreement = state.agreements.find((a) => a.fieldId === fieldId);
  const harvestOrder = state.harvestOrders.find((h) => h.fieldId === fieldId);

  return {
    ...field,
    farmer,
    village,
    division,
    cultivation,
    inspectionHistory,
    seniority,
    agreement,
    harvestOrder,
  };
}

export function getDailyCaneFlowSeries(state) {
  const target = Number(state.dashboardConfig?.dailyTargetTons || 4600);
  return state.caneYard.map((yd) => {
    const dayReceived = round2(
      state.weighments
        .filter((w) => w.weighmentDate === yd.date)
        .reduce((s, w) => s + Number(w.netWeightTons || 0), 0)
    );
    const dayCrushed = round2(
      state.crushing
        .filter((c) => c.date === yd.date)
        .reduce((s, c) => s + Number(c.crushedTons || 0), 0)
    );
    const closingYard = computeYardClosing(yd.openingStockTons, dayReceived, dayCrushed);
    const label = new Date(`${yd.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' });
    return {
      day: label,
      date: yd.date,
      openingYard: yd.openingStockTons,
      received: dayReceived,
      crushed: dayCrushed,
      closingYard,
      target,
    };
  });
}

export function getDashboardMetrics(state) {
  const flowSeries = getDailyCaneFlowSeries(state);
  const latestDay = flowSeries[flowSeries.length - 1] || {
    date: state.dashboardConfig.referenceDate,
    openingYard: 0,
    received: 0,
    crushed: 0,
    closingYard: 0,
  };

  const weeklyReceived = round2(flowSeries.reduce((s, d) => s + d.received, 0));
  const weeklyCrushed = round2(flowSeries.reduce((s, d) => s + d.crushed, 0));

  const activeFarmers = state.farmers.filter((f) => f.status === 'Active').length;
  const registeredFields = state.fields.length;
  const totalAcres = round2(state.fields.reduce((s, f) => s + Number(f.acres || 0), 0));
  const agreedAcres = round2(state.agreements.reduce((s, a) => s + Number(a.agreedAcres || 0), 0));
  const agreementCoveragePct = totalAcres > 0 ? Math.round((agreedAcres / totalAcres) * 1000) / 10 : 0;

  const harvestOrdersOpen = state.harvestOrders.filter(
    (h) => !['Completed'].includes(h.status)
  ).length;

  const pendingLoads = state.tripSheets.filter((ts) =>
    ['Issued', 'In Transit', 'At Gate', 'At Weighbridge'].includes(ts.status)
  ).length;

  const vehicleArrivalsToday = state.gateEntries.filter(
    (ge) => ge.entryDate === latestDay.date
  ).length;

  const pendingFarmerPaymentsInr = state.payments
    .filter((p) => p.status === 'Pending')
    .reduce((s, p) => s + Number(p.netPayable || 0), 0);

  return {
    dailyTarget: Number(state.dashboardConfig.dailyTargetTons || 4600),
    weeklyTarget: Number(state.dashboardConfig.weeklyTargetTons || 32200),
    monthlyTarget: Number(state.dashboardConfig.monthlyTargetTons || 128800),
    actualReceivedToday: latestDay.received,
    actualCrushedToday: latestDay.crushed,
    openingYardToday: latestDay.openingYard,
    caneYardBalance: latestDay.closingYard,
    weeklyReceived,
    weeklyCrushed,
    monthlyReceived: weeklyReceived,
    monthlyCrushed: weeklyCrushed,
    activeFarmers,
    registeredFields,
    totalAcres,
    agreedAcres,
    agreementCoveragePct,
    harvestOrdersOpen,
    pendingLoads,
    vehicleArrivalsToday,
    pendingFarmerPaymentsInr,
    unreadNotifications: state.notifications.filter((n) => n.unread).length,
    pendingRequests: state.harvestOrders.filter((h) => h.status === 'Pending Approval').length,
    earlyRequests: state.harvestOrders.filter((h) => h.earlyException).length,
  };
}

export function getSeniorityQueuePreview(state) {
  const refDate = state.dashboardConfig?.referenceDate || '2026-12-02';
  const refMs = new Date(`${refDate}T00:00:00Z`).getTime();

  return state.seniority.slice(0, 25).map((sen) => {
    const field = state.fields.find((f) => f.id === sen.fieldId);
    const farmer = state.farmers.find((f) => f.id === sen.farmerId);
    const village = state.villages.find((v) => v.id === sen.villageId);
    const division = state.divisions.find((d) => d.id === field?.divisionId);
    const clt = state.cultivation.find((c) => c.fieldId === sen.fieldId);
    const ho = state.harvestOrders.find((h) => h.seniorityId === sen.id);
    const wb = state.weighments.find((w) => w.fieldId === sen.fieldId);

    const plantedMs = clt?.plantedOn ? new Date(`${clt.plantedOn}T00:00:00Z`).getTime() : refMs;
    const cropAgeDays = Math.max(0, Math.round((refMs - plantedMs) / 86400000));

    return {
      id: ho?.orderNo || sen.id,
      seniorityId: sen.id,
      seniorityRank: sen.originalRank,
      farmerId: sen.farmerId,
      farmerName: farmer?.name || '—',
      village: village?.name || '—',
      division: division?.name || '—',
      fieldId: sen.fieldId,
      fieldCode: field?.code || '—',
      acres: field?.acres || 0,
      cropAgeDays,
      maturityStatus: sen.maturityEligible ? 'Eligible' : `Immature (${cropAgeDays}d)`,
      scheduleStatus: ho?.status || 'Queued',
      grossTons: wb?.grossWeightTons || 0,
      tareTons: wb?.tareWeightTons || 0,
      netTons: wb?.netWeightTons || 0,
      isDemo: true,
    };
  });
}

export function getDivisionBreakdown(state) {
  return state.divisions.map((div) => {
    const divVillages = state.villages.filter((v) => v.divisionId === div.id);
    const divFarmers = state.farmers.filter((f) => f.divisionId === div.id);
    const divFields = state.fields.filter((f) => f.divisionId === div.id);
    const incharge = state.users.find((u) => u.id === div.inchargeUserId);
    const totalAcres = round2(divFields.reduce((s, f) => s + Number(f.acres || 0), 0));
    const agreedAcres = round2(
      state.agreements
        .filter((a) => divFields.some((f) => f.id === a.fieldId))
        .reduce((s, a) => s + Number(a.agreedAcres || 0), 0)
    );
    return {
      id: div.id,
      name: div.name,
      incharge: incharge?.name || '—',
      villages: divVillages.length,
      farmers: divFarmers.length,
      fields: divFields.length,
      totalAcres,
      agreedAcres,
    };
  });
}
