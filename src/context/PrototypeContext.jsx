import React, { createContext, useContext, useMemo, useState, useCallback, useEffect } from 'react';
import { ROLE_MAP } from '../config/roles';
import { NAV_GROUPS, findNavItem } from '../config/navigation';
import { buildInitialDataState } from '../data/initialData';
import { validateDatasets } from '../utils/dataValidator';
import {
  getDashboardMetrics,
  getDailyCaneFlowSeries,
  getSeniorityQueuePreview,
  getDivisionBreakdown,
  getFarmerSummary,
  getFieldDetails,
  computeWeighmentNet,
  computeYardClosing,
  computePaymentStatement,
} from '../utils/selectors';
import { nextSequentialId } from '../utils/idGenerator';
import { INITIAL_ACTIVITIES } from '../data/phase1Seed';

const PrototypeContext = createContext(null);

export function PrototypeProvider({ children }) {
  const [roleId, setRoleId] = useState('gm_cane');
  const [activePage, setActivePage] = useState('overview.dashboard');
  const [expandedGroups, setExpandedGroups] = useState({
    overview: true,
    cane_management: true,
    field_operations: false,
    harvest_transport: false,
    factory_operations: false,
    accounts_payments: false,
    reports_analytics: false,
    administration: false,
  });
  const [lang, setLang] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  // Single central React state holding all 23 JSON datasets (in-memory only; no localStorage/sessionStorage)
  const [dataState, setDataState] = useState(() => buildInitialDataState());
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  const activeRole = ROLE_MAP[roleId] || ROLE_MAP.gm_cane;

  const addToast = useCallback((message, tone = 'green') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const logActivity = useCallback(
    (type, title, detail) => {
      setActivities((prev) => [
        {
          id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          type,
          title,
          detail,
          actor: `${activeRole.actorName} (${activeRole.label})`,
          time: 'Just now',
        },
        ...prev,
      ]);
    },
    [activeRole]
  );

  // Reusable Phase 2 CRUD & status actions over the 23 datasets
  const addRecord = useCallback(
    (collectionKey, record) => {
      setDataState((prev) => {
        const list = prev[collectionKey];
        if (!Array.isArray(list)) return prev;
        const nextRecord = { isDemo: true, ...record };
        return { ...prev, [collectionKey]: [nextRecord, ...list] };
      });
      logActivity(collectionKey, `Added record to ${collectionKey}`, `ID: ${record.id}`);
    },
    [logActivity]
  );

  const updateRecord = useCallback(
    (collectionKey, id, patch) => {
      setDataState((prev) => {
        const list = prev[collectionKey];
        if (!Array.isArray(list)) {
          if (prev[collectionKey] && typeof prev[collectionKey] === 'object') {
            return { ...prev, [collectionKey]: { ...prev[collectionKey], ...patch } };
          }
          return prev;
        }
        return {
          ...prev,
          [collectionKey]: list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        };
      });
      logActivity(collectionKey, `Updated ${collectionKey} record ${id}`, 'Modified in React state');
    },
    [logActivity]
  );

  const deleteRecord = useCallback(
    (collectionKey, id) => {
      setDataState((prev) => {
        const list = prev[collectionKey];
        if (!Array.isArray(list)) return prev;
        return {
          ...prev,
          [collectionKey]: list.filter((item) => item.id !== id),
        };
      });
      logActivity(collectionKey, `Removed ${collectionKey} record ${id}`, 'Deleted in React state');
    },
    [logActivity]
  );

  const updateStatus = useCallback(
    (collectionKey, id, nextStatus, extraPatch = {}) => {
      setDataState((prev) => {
        const list = prev[collectionKey];
        if (!Array.isArray(list)) return prev;
        return {
          ...prev,
          [collectionKey]: list.map((item) =>
            item.id === id ? { ...item, status: nextStatus, ...extraPatch } : item
          ),
        };
      });
      logActivity(collectionKey, `${collectionKey} ${id} status -> ${nextStatus}`, 'Status updated');
    },
    [logActivity]
  );

  const resetDemoData = useCallback(() => {
    setDataState(buildInitialDataState());
    setActivities(INITIAL_ACTIVITIES);
    setGlobalSearch('');
    addToast('All 23 JSON datasets restored to initial sample state.');
  }, [addToast]);

  // Atomic workflow action: Weighbridge -> Gate Entry -> Trip Sheet -> Harvest Order -> Cane Yard -> Farmer Payment
  const recordWeighment = useCallback(
    ({ gateEntryId, grossWeightTons, tareWeightTons, weighmentDate, operatorId }) => {
      const gross = Number(grossWeightTons);
      const tare = Number(tareWeightTons);
      const net = computeWeighmentNet(gross, tare);
      if (gross < 0 || tare < 0 || gross < tare || net <= 0) {
        addToast('Gross weight must be greater than Tare weight (both non-negative).', 'amber');
        return false;
      }

      setDataState((prev) => {
        const ge = prev.gateEntries.find((g) => g.id === gateEntryId);
        if (!ge) return prev;
        const ts = prev.tripSheets.find((t) => t.id === ge.tripSheetId);
        if (!ts) return prev;

        const wbId = nextSequentialId(prev.weighments, 'WB', 4);
        const slipNo = `WB-26-${4400 + prev.weighments.length + 1}`;
        const date = weighmentDate || ge.entryDate || prev.dashboardConfig.referenceDate;

        const newWb = {
          id: wbId,
          slipNo,
          gateEntryId: ge.id,
          tripSheetId: ts.id,
          harvestOrderId: ts.harvestOrderId,
          fieldId: ts.fieldId,
          farmerId: ts.farmerId,
          villageId: ts.villageId,
          vehicleId: ts.vehicleId,
          operatorId: operatorId || 'USR-019',
          weighmentDate: date,
          grossWeightTons: gross,
          tareWeightTons: tare,
          netWeightTons: net,
          isDemo: true,
        };

        const nextWeighments = [newWb, ...prev.weighments];
        const nextGateEntries = prev.gateEntries.map((g) =>
          g.id === ge.id ? { ...g, status: 'Weighed' } : g
        );
        const nextTripSheets = prev.tripSheets.map((t) =>
          t.id === ts.id ? { ...t, status: 'Completed' } : t
        );
        const nextHarvestOrders = prev.harvestOrders.map((h) =>
          h.id === ts.harvestOrderId ? { ...h, status: 'Weighed' } : h
        );

        // Update or append Cane Yard daily stock
        const dayReceived = Math.round(
          nextWeighments
            .filter((w) => w.weighmentDate === date)
            .reduce((s, w) => s + Number(w.netWeightTons || 0), 0) * 100
        ) / 100;
        const dayCrushed = Math.round(
          prev.crushing
            .filter((c) => c.date === date)
            .reduce((s, c) => s + Number(c.crushedTons || 0), 0) * 100
        ) / 100;

        let nextYard = prev.caneYard;
        const existingYard = prev.caneYard.find((y) => y.date === date);
        if (existingYard) {
          nextYard = prev.caneYard.map((y) =>
            y.date === date
              ? {
                  ...y,
                  caneReceivedTons: dayReceived,
                  closingStockTons: computeYardClosing(y.openingStockTons, dayReceived, dayCrushed),
                }
              : y
          );
        } else {
          const prevClosing = prev.caneYard[prev.caneYard.length - 1]?.closingStockTons || 0;
          nextYard = [
            ...prev.caneYard,
            {
              id: `YD-${date}`,
              date,
              openingStockTons: prevClosing,
              caneReceivedTons: dayReceived,
              caneCrushedTons: dayCrushed,
              closingStockTons: computeYardClosing(prevClosing, dayReceived, dayCrushed),
              isDemo: true,
            },
          ];
        }

        // Update or create farmer's Pending Payment Statement
        const farmerTotalNet = Math.round(
          nextWeighments
            .filter((w) => w.farmerId === ts.farmerId)
            .reduce((s, w) => s + Number(w.netWeightTons || 0), 0) * 100
        ) / 100;
        const subsidiesAmt = prev.subsidies
          .filter((sub) => sub.farmerId === ts.farmerId && sub.status === 'Approved')
          .reduce((s, sub) => s + Number(sub.amount || 0), 0);

        const existingPay = prev.payments.find((p) => p.farmerId === ts.farmerId && p.status === 'Pending');
        const caneRate = prev.dashboardConfig.defaultCaneRatePerTon || 3150;
        const cuttingRate = prev.dashboardConfig.defaultCuttingRatePerTon || 450;

        let nextPayments = prev.payments;
        if (existingPay) {
          const otherDed = Math.max(0, existingPay.deductions - existingPay.cuttingCharges);
          const calc = computePaymentStatement({
            eligibleNetTons: farmerTotalNet,
            caneRatePerTon: existingPay.caneRatePerTon,
            cuttingRatePerTon: existingPay.cuttingRatePerTon,
            advances: existingPay.advances,
            otherDeductions: otherDed,
            applicableSubsidies: subsidiesAmt,
          });
          nextPayments = prev.payments.map((p) =>
            p.id === existingPay.id
              ? { ...p, eligibleNetTons: farmerTotalNet, applicableSubsidies: subsidiesAmt, ...calc }
              : p
          );
        } else {
          const calc = computePaymentStatement({
            eligibleNetTons: farmerTotalNet,
            caneRatePerTon: caneRate,
            cuttingRatePerTon: cuttingRate,
            advances: 0,
            otherDeductions: 400,
            applicableSubsidies: subsidiesAmt,
          });
          const payId = nextSequentialId(prev.payments, 'PAY', 4);
          nextPayments = [
            {
              id: payId,
              statementNo: `STMT-26-${payId.replace('PAY-', '')}`,
              farmerId: ts.farmerId,
              villageId: ts.villageId,
              eligibleNetTons: farmerTotalNet,
              caneRatePerTon: caneRate,
              cuttingRatePerTon: cuttingRate,
              advances: 0,
              applicableSubsidies: subsidiesAmt,
              ...calc,
              status: 'Pending',
              paidDate: null,
              preparedByUserId: 'USR-021',
              isDemo: true,
            },
            ...prev.payments,
          ];
        }

        return {
          ...prev,
          weighments: nextWeighments,
          gateEntries: nextGateEntries,
          tripSheets: nextTripSheets,
          harvestOrders: nextHarvestOrders,
          caneYard: nextYard,
          payments: nextPayments,
        };
      });

      logActivity('weighments', `Weighment recorded (${net} t net)`, `Gate Entry ${gateEntryId} · Gross ${gross} t − Tare ${tare} t`);
      addToast(`Weighment ${net} t saved. Cane Yard & Farmer Payment updated.`);
      return true;
    },
    [addToast, logActivity]
  );

  // Atomic workflow action: Shift Crushing -> Cane Yard Closing Stock
  const recordCrushingShift = useCallback(
    ({ date, shift, crushedTons, hoursRun, sugarBagsProduced, molassesTons, bagasseTons }) => {
      const crushed = Number(crushedTons) || 0;
      if (crushed <= 0) {
        addToast('Crushed cane tonnage must be greater than zero.', 'amber');
        return false;
      }
      setDataState((prev) => {
        const crId = nextSequentialId(prev.crushing, 'CR', 4);
        const newCrush = {
          id: crId,
          date,
          shift,
          crushedTons: Math.round(crushed * 100) / 100,
          hoursRun: Number(hoursRun) || 7.5,
          sugarBagsProduced: Number(sugarBagsProduced) || 0,
          molassesTons: Number(molassesTons) || 0,
          bagasseTons: Number(bagasseTons) || 0,
          isDemo: true,
        };
        const nextCrushing = [newCrush, ...prev.crushing];
        const dayCrushed = Math.round(
          nextCrushing
            .filter((c) => c.date === date)
            .reduce((s, c) => s + Number(c.crushedTons || 0), 0) * 100
        ) / 100;
        const dayReceived = Math.round(
          prev.weighments
            .filter((w) => w.weighmentDate === date)
            .reduce((s, w) => s + Number(w.netWeightTons || 0), 0) * 100
        ) / 100;

        let nextYard = prev.caneYard;
        const existingYard = prev.caneYard.find((y) => y.date === date);
        if (existingYard) {
          nextYard = prev.caneYard.map((y) =>
            y.date === date
              ? {
                  ...y,
                  caneCrushedTons: dayCrushed,
                  closingStockTons: computeYardClosing(y.openingStockTons, dayReceived, dayCrushed),
                }
              : y
          );
        } else {
          const prevClosing = prev.caneYard[prev.caneYard.length - 1]?.closingStockTons || 0;
          nextYard = [
            ...prev.caneYard,
            {
              id: `YD-${date}`,
              date,
              openingStockTons: prevClosing,
              caneReceivedTons: dayReceived,
              caneCrushedTons: dayCrushed,
              closingStockTons: computeYardClosing(prevClosing, dayReceived, dayCrushed),
              isDemo: true,
            },
          ];
        }

        return { ...prev, crushing: nextCrushing, caneYard: nextYard };
      });
      logActivity('crushing', `Shift crushing logged (+${crushed} t)`, `${date} · ${shift}`);
      addToast(`Crushing entry (+${crushed} t) saved & Cane Yard stock updated.`);
      return true;
    },
    [addToast, logActivity]
  );

  const recalculatePendingPayments = useCallback(
    (caneRatePerTon, cuttingRatePerTon) => {
      setDataState((prev) => {
        const nextPayments = prev.payments.map((p) => {
          if (p.status !== 'Pending') return p;
          const otherDed = Math.max(0, p.deductions - p.cuttingCharges);
          const calc = computePaymentStatement({
            eligibleNetTons: p.eligibleNetTons,
            caneRatePerTon: Number(caneRatePerTon),
            cuttingRatePerTon: Number(cuttingRatePerTon),
            advances: p.advances,
            otherDeductions: otherDed,
            applicableSubsidies: p.applicableSubsidies,
          });
          return {
            ...p,
            caneRatePerTon: Number(caneRatePerTon),
            cuttingRatePerTon: Number(cuttingRatePerTon),
            ...calc,
          };
        });
        return {
          ...prev,
          dashboardConfig: {
            ...prev.dashboardConfig,
            defaultCaneRatePerTon: Number(caneRatePerTon),
            defaultCuttingRatePerTon: Number(cuttingRatePerTon),
          },
          payments: nextPayments,
        };
      });
      logActivity('payments', 'Recalculated pending farmer statements', `Cane ₹${caneRatePerTon}/t · Cutting ₹${cuttingRatePerTon}/t`);
      addToast(`Pending statements recalculated (Cane ₹${caneRatePerTon}/t, Cutting ₹${cuttingRatePerTon}/t).`);
    },
    [addToast, logActivity]
  );

  const navigateTo = useCallback((pageId) => {
    const { group } = findNavItem(pageId);
    setActivePage(pageId);
    setExpandedGroups((prev) => ({ ...prev, [group.id]: true }));
    setMobileMenuOpen(false);
  }, []);

  const switchRole = useCallback(
    (nextRoleId) => {
      const nextRole = ROLE_MAP[nextRoleId];
      if (!nextRole) return;
      setRoleId(nextRoleId);
      const currentGroup = findNavItem(activePage).group.id;
      if (!nextRole.allowedGroups.includes(currentGroup)) {
        navigateTo(nextRole.homePage);
      }
      addToast(`Switched simulated view to ${nextRole.label} (${nextRole.actorName})`);
    },
    [activePage, addToast, navigateTo]
  );

  const toggleGroup = useCallback((groupId) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  }, []);

  const updateTargets = useCallback(
    (nextTargets) => {
      setDataState((prev) => ({
        ...prev,
        dashboardConfig: {
          ...prev.dashboardConfig,
          ...nextTargets,
        },
      }));
      logActivity(
        'config',
        `Targets updated: Daily ${Number(nextTargets.dailyTargetTons).toLocaleString('en-IN')} t`,
        `Weekly ${Number(nextTargets.weeklyTargetTons).toLocaleString('en-IN')} t · 4-Week Monthly ${Number(nextTargets.monthlyTargetTons).toLocaleString('en-IN')} t`
      );
      addToast('Prototype cane targets updated in React state.');
    },
    [addToast, logActivity]
  );

  const markNotificationRead = useCallback((notifId) => {
    setDataState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, unread: false } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setDataState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    addToast('All demo notifications marked as read.');
  }, [addToast]);

  // Derived integrity validation & selectors
  const validationReport = useMemo(() => validateDatasets(dataState), [dataState]);

  useEffect(() => {
    if (import.meta.env.DEV && (!validationReport.isValid || validationReport.warnings.length > 0)) {
      if (validationReport.errors.length) {
        console.warn('[CANE360 Data Validator] Integrity errors:', validationReport.errors);
      }
      if (validationReport.warnings.length) {
        console.warn('[CANE360 Data Validator] Warnings:', validationReport.warnings);
      }
    }
  }, [validationReport]);

  const dashboardMetrics = useMemo(() => getDashboardMetrics(dataState), [dataState]);
  const caneFlow = useMemo(() => getDailyCaneFlowSeries(dataState), [dataState]);
  const queueSnapshot = useMemo(() => getSeniorityQueuePreview(dataState), [dataState]);
  const divisions = useMemo(() => getDivisionBreakdown(dataState), [dataState]);

  const getFarmerSummaryById = useCallback(
    (farmerId) => getFarmerSummary(dataState, farmerId),
    [dataState]
  );
  const getFieldDetailsById = useCallback(
    (fieldId) => getFieldDetails(dataState, fieldId),
    [dataState]
  );

  const visibleNavGroups = useMemo(() => {
    return NAV_GROUPS.filter((g) => activeRole.allowedGroups.includes(g.id));
  }, [activeRole]);

  const organizationDisplay = useMemo(
    () => ({
      ...dataState.organization,
      subtitle: `${dataState.organization.district} District, ${dataState.organization.state}`,
    }),
    [dataState.organization]
  );

  const value = {
    // Central 23-dataset state & CRUD actions
    dataState,
    addRecord,
    updateRecord,
    deleteRecord,
    updateStatus,
    resetDemoData,
    resetPrototypeState: resetDemoData,
    recordWeighment,
    recordCrushingShift,
    recalculatePendingPayments,
    validationReport,

    // Derived selectors
    dashboardMetrics,
    caneFlow,
    queueSnapshot,
    divisions,
    getFarmerSummaryById,
    getFieldDetailsById,

    // Organization & Config
    organization: organizationDisplay,
    targets: dataState.dashboardConfig,
    updateTargets,

    // Role, Navigation & UI State
    roleId,
    activeRole,
    switchRole,
    activePage,
    navigateTo,
    expandedGroups,
    toggleGroup,
    visibleNavGroups,
    lang,
    setLang,
    mobileMenuOpen,
    setMobileMenuOpen,
    globalSearch,
    setGlobalSearch,
    activities,
    notifications: dataState.notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toasts,
    addToast,
    confirmState,
    setConfirmState,
  };

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>;
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error('usePrototype must be used within PrototypeProvider');
  return ctx;
}
