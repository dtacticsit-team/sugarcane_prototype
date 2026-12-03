const DICT = {
  workspace: ['MODULES', 'ವಿಭಾಗಗಳು'],
  searchPlaceholder: ['Search modules, farmers, villages…', 'ರೈತರು, ಗ್ರಾಮಗಳು, ವಿಭಾಗಗಳನ್ನು ಹುಡುಕಿ…'],
  allSystemsGood: ['Prototype Active · In-Memory Demo State', 'ಪ್ರೋಟೋಟೈಪ್ ಸಕ್ರಿಯ · ಡೆಮೊ ಸ್ಥಿತಿ'],
  dailyTarget: ['Daily Cane Target', 'ದೈನಂದಿನ ಕಬ್ಬು ಗುರಿ'],
  weeklyTarget: ['Weekly Cane Target', 'ವಾರದ ಕಬ್ಬು ಗುರಿ'],
  monthlyTarget: ['4-Week Monthly Target', '4-ವಾರದ ಮಾಸಿಕ ಗುರಿ'],
  caneReceived: ['Actual Cane Received', 'ಸ್ವೀಕರಿಸಿದ ಕಬ್ಬು'],
  caneCrushed: ['Actual Cane Crushed', 'ಅರೆದ ಕಬ್ಬು'],
  yardBalance: ['Cane Yard Balance', 'ಯಾರ್ಡ್ ಕಬ್ಬು ಶಿಲ್ಕು'],
  activeFarmers: ['Active Farmers', 'ಸಕ್ರಿಯ ರೈತರು'],
  registeredFields: ['Registered Fields', 'ನೋಂದಾಯಿತ ಹೊಲಗಳು'],
  agreementCoverage: ['Agreement Coverage', 'ಒಪ್ಪಂದ ವ್ಯಾಪ್ತಿ'],
  harvestOrders: ['Harvest Orders', 'ಕಟಾವು ಆದೇಶಗಳು'],
  pendingLoads: ['Pending Loads', 'ಬಾಕಿ ಲೋಡ್‌ಗಳು'],
  vehicleArrivals: ['Vehicle Arrivals', 'ವಾಹನ ಆಗಮನ'],
  pendingPayments: ['Pending Farmer Payments', 'ಬಾಕಿ ರೈತ ಪಾವತಿ'],
  configureTargets: ['Configure Targets', 'ಗುರಿಗಳನ್ನು ಹೊಂದಿಸಿ'],
  resetDemoState: ['Reset Demo State', 'ಡೆಮೊ ಮರುಹೊಂದಿಸಿ'],
  simulatedBadge: ['SIMULATED ACCESS', 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಪ್ರವೇಶ'],
};

export function t(key, lang = 'en') {
  const entry = DICT[key];
  if (!entry) return key;
  return lang === 'kn' ? entry[1] : entry[0];
}

export function formatIN(num) {
  return new Intl.NumberFormat('en-IN').format(Number(num) || 0);
}

export function formatTons(num) {
  return `${formatIN(Math.round(Number(num) || 0))} t`;
}

export function formatINR(num) {
  return `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(num) || 0)}`;
}
