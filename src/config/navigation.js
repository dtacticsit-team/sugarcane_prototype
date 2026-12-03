export const NAV_GROUPS = [
  {
    id: 'overview',
    label: 'Overview',
    labelKn: 'ಅವಲೋಕನ',
    icon: 'LayoutDashboard',
    items: [
      { id: 'overview.dashboard', label: 'Management Dashboard', labelKn: 'ನಿರ್ವಹಣಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', phase: 1, workflowStage: 'Control Tower' },
      { id: 'overview.workspace', label: 'Role Workspace', labelKn: 'ಪಾತ್ರ ಕಾರ್ಯಸ್ಥಳ', phase: 1, workflowStage: 'Role Focus' },
      { id: 'overview.notifications', label: 'Notifications', labelKn: 'ಅಧಿಸೂಚನೆಗಳು', phase: 1, badgeKey: 'unreadNotifications', workflowStage: 'Alerts' },
    ],
  },
  {
    id: 'cane_management',
    label: 'Cane Management',
    labelKn: 'ಕಬ್ಬು ನಿರ್ವಹಣೆ',
    icon: 'Sprout',
    items: [
      { id: 'cane.farmers', label: 'Farmer Master', labelKn: 'ರೈತರ ಮಾಸ್ಟರ್', phase: 3, workflowStage: '1. Farmer Registration' },
      { id: 'cane.villages', label: 'Village Master', labelKn: 'ಗ್ರಾಮ ಮಾಸ್ಟರ್', phase: 3, workflowStage: 'Master Data' },
      { id: 'cane.fields', label: 'Field Master', labelKn: 'ಹೊಲ ಮಾಸ್ಟರ್', phase: 3, workflowStage: '2. Field Registration' },
      { id: 'cane.agreements', label: 'Agreement Management', labelKn: 'ಒಪ್ಪಂದ ನಿರ್ವಹಣೆ', phase: 3, workflowStage: '4. Agreement' },
      { id: 'cane.cultivation', label: 'Cultivation Management', labelKn: 'ಬೇಸಾಯ ನಿರ್ವಹಣೆ', phase: 3, workflowStage: '3. Cultivation' },
    ],
  },
  {
    id: 'field_operations',
    label: 'Field Operations',
    labelKn: 'ಕ್ಷೇತ್ರ ಕಾರ್ಯಾಚರಣೆ',
    icon: 'ClipboardCheck',
    items: [
      { id: 'field.assignments', label: 'Employee Assignments', labelKn: 'ಸಿಬ್ಬಂದಿ ನಿಯೋಜನೆ', phase: 4, workflowStage: 'Beat Allocation' },
      { id: 'field.officer_workspace', label: 'Field Officer Workspace', labelKn: 'ಕ್ಷೇತ್ರ ಅಧಿಕಾರಿ ಸ್ಥಳ', phase: 4, workflowStage: 'Mobile Field Hub' },
      { id: 'field.inspections', label: 'Field Inspections', labelKn: 'ಹೊಲ ತಪಾಸಣೆಗಳು', phase: 4, workflowStage: '5. Inspection' },
      { id: 'field.maturity', label: 'Crop Maturity', labelKn: 'ಬೆಳೆ ಪಕ್ವತೆ', phase: 4, workflowStage: '6. Maturity Eligibility' },
      { id: 'field.seniority', label: 'Seniority Queue', labelKn: 'ಹಿರಿಯತನ ಸರದಿ', phase: 4, badgeKey: 'pendingRequests', workflowStage: '7. Seniority Queue' },
      { id: 'field.early_harvest', label: 'Early Harvest Requests & Approvals', labelKn: 'ಮುಂಚಿತ ಕಟಾವು ಅನುಮೋದನೆ', phase: 4, badgeKey: 'earlyRequests', workflowStage: 'Exception Audit' },
    ],
  },
  {
    id: 'harvest_transport',
    label: 'Harvest & Transport',
    labelKn: 'ಕಟಾವು ಮತ್ತು ಸಾಗಾಣಿಕೆ',
    icon: 'Truck',
    items: [
      { id: 'harvest.batches', label: 'Cutting Batch Management', labelKn: 'ಕಟಾವು ತಂಡಗಳು', phase: 5, workflowStage: '10. Batch Allocation' },
      { id: 'harvest.labour', label: 'Labour Details', labelKn: 'ಕಾರ್ಮಿಕ ವಿವರಗಳು', phase: 5, workflowStage: 'Gang Roster' },
      { id: 'harvest.orders', label: 'Cutting Orders', labelKn: 'ಕಟಾವು ಆದೇಶಗಳು', phase: 5, workflowStage: '8–9. Harvest & Cutting Order' },
      { id: 'harvest.vehicles', label: 'Vehicle Allocation', labelKn: 'ವಾಹನ ಹಂಚಿಕೆ', phase: 5, workflowStage: 'Fleet Dispatch' },
      { id: 'harvest.trip_sheets', label: 'Trip Sheet Generation', labelKn: 'ಟ್ರಿಪ್ ಶೀಟ್', phase: 5, workflowStage: '11. Trip Sheet' },
      { id: 'harvest.history', label: 'Transport History', labelKn: 'ಸಾಗಾಣಿಕೆ ಇತಿಹಾಸ', phase: 5, workflowStage: 'Transit Log' },
    ],
  },
  {
    id: 'factory_operations',
    label: 'Factory Operations',
    labelKn: 'ಕಾರ್ಖಾನೆ ಕಾರ್ಯಾಚರಣೆ',
    icon: 'Factory',
    items: [
      { id: 'factory.gate', label: 'Security Gate Entry', labelKn: 'ಗೇಟ್ ಪ್ರವೇಶ', phase: 6, workflowStage: '12. Gate Entry' },
      { id: 'factory.weighbridge', label: 'Weighbridge', labelKn: 'ತೂಕದ ಸೇತುವೆ', phase: 6, workflowStage: '13. Weighbridge' },
      { id: 'factory.yard', label: 'Cane Yard', labelKn: 'ಕಬ್ಬು ಯಾರ್ಡ್', phase: 6, workflowStage: '14. Cane Yard' },
      { id: 'factory.crushing', label: 'Daily Crushing', labelKn: 'ದೈನಂದಿನ ಅರೆಯುವಿಕೆ', phase: 6, workflowStage: '15. Crushing' },
      { id: 'factory.production', label: 'Production Entry', labelKn: 'ಉತ್ಪಾದನೆ ದಾಖಲೆ', phase: 6, workflowStage: '16. Production Records' },
      { id: 'factory.maintenance', label: 'Maintenance Planning', labelKn: 'ನಿರ್ವಹಣಾ ಯೋಜನೆ', phase: 6, workflowStage: 'Mill Uptime' },
    ],
  },
  {
    id: 'accounts_payments',
    label: 'Accounts & Payments',
    labelKn: 'ಲೆಕ್ಕಪತ್ರ ಮತ್ತು ಪಾವತಿ',
    icon: 'IndianRupee',
    items: [
      { id: 'accounts.statements', label: 'Farmer Payment Statements', labelKn: 'ರೈತರ ಪಾವತಿ ವಿವರ', phase: 7, workflowStage: '17. Farmer Payment' },
      { id: 'accounts.cutting_charges', label: 'Cutting Charges', labelKn: 'ಕಟಾವು ಶುಲ್ಕ', phase: 7, workflowStage: 'Configurable Rate' },
      { id: 'accounts.advances', label: 'Advances', labelKn: 'ಮುಂಗಡಗಳು', phase: 7, workflowStage: 'Recovery Ledger' },
      { id: 'accounts.deductions', label: 'Deductions', labelKn: 'ಕಡಿತಗಳು', phase: 7, workflowStage: 'Transport & Store' },
      { id: 'accounts.subsidies', label: 'Subsidies', labelKn: 'ಸಹಾಯಧನಗಳು', phase: 7, workflowStage: 'Incentives' },
      { id: 'accounts.history', label: 'Payment History', labelKn: 'ಪಾವತಿ ಇತಿಹಾಸ', phase: 7, workflowStage: 'Settlements' },
    ],
  },
  {
    id: 'reports_analytics',
    label: 'Reports & Analytics',
    labelKn: 'ವರದಿಗಳು ಮತ್ತು ವಿಶ್ಲೇಷಣೆ',
    icon: 'BarChart3',
    items: [
      { id: 'reports.farmers', label: 'Farmer Reports', labelKn: 'ರೈತರ ವರದಿ', phase: 8 },
      { id: 'reports.villages', label: 'Village Reports', labelKn: 'ಗ್ರಾಮ ವರದಿ', phase: 8 },
      { id: 'reports.divisions', label: 'Division Reports', labelKn: 'ವಿಭಾಗ ವರದಿ', phase: 8 },
      { id: 'reports.cultivation', label: 'Cultivation Reports', labelKn: 'ಬೇಸಾಯ ವರದಿ', phase: 8 },
      { id: 'reports.harvest', label: 'Harvest Reports', labelKn: 'ಕಟಾವು ವರದಿ', phase: 8 },
      { id: 'reports.transport', label: 'Transport Reports', labelKn: 'ಸಾಗಾಣಿಕೆ ವರದಿ', phase: 8 },
      { id: 'reports.weighbridge', label: 'Weighbridge Reports', labelKn: 'ತೂಕ ವರದಿ', phase: 8 },
      { id: 'reports.cane_receipt', label: 'Cane Receipt Reports', labelKn: 'ಕಬ್ಬು ಸ್ವೀಕೃತಿ ವರದಿ', phase: 8 },
      { id: 'reports.crushing', label: 'Crushing Reports', labelKn: 'ಅರೆಯುವಿಕೆ ವರದಿ', phase: 8 },
      { id: 'reports.payments', label: 'Payment Reports', labelKn: 'ಪಾವತಿ ವರದಿ', phase: 8 },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    labelKn: 'ಆಡಳಿತ',
    icon: 'ShieldCheck',
    items: [
      { id: 'admin.employees', label: 'Employee Master', labelKn: 'ಸಿಬ್ಬಂದಿ ಮಾಸ್ಟರ್', phase: 8 },
      { id: 'admin.roles', label: 'Role Selection', labelKn: 'ಪಾತ್ರ ಆಯ್ಕೆ', phase: 1 },
      { id: 'admin.permissions', label: 'Permission Demonstration', labelKn: 'ಅನುಮತಿ ಪ್ರದರ್ಶನ', phase: 1 },
      { id: 'admin.masters', label: 'Division & Village Masters', labelKn: 'ವಿಭಾಗ ಮತ್ತು ಗ್ರಾಮ ಮಾಸ್ಟರ್', phase: 8 },
      { id: 'admin.config', label: 'Configuration', labelKn: 'ಸಂರಚನೆ', phase: 1 },
    ],
  },
];

export function findNavItem(pageId) {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((i) => i.id === pageId);
    if (item) return { group, item };
  }
  return { group: NAV_GROUPS[0], item: NAV_GROUPS[0].items[0] };
}
