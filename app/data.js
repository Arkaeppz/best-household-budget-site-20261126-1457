// HomeLedger data: one worked-example month for the Alvarez household,
// November 2026. Every figure below is authored example data; the category
// actuals sum to the expense log, and the log sums to the dashboard totals.
// Cross-checks live in data.js itself: categoryTotals() and logTotals() must
// agree, and the dashboard renders both so a mismatch is visible at once.

export const MONTH = { label: 'November 2026', year: 2026, monthIndex: 10 };

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Maya + Jordan, two kids (8 and 5)',
  home: '3-bed rented house, two cars, one dog',
};

export const INCOME = {
  total: 5850,
  lines: [
    { source: 'Maya — salary (take-home)', amount: 3400 },
    { source: 'Jordan — salary (take-home)', amount: 2330 },
    { source: 'Weekend market stall', amount: 120 },
  ],
};

// Budget vs actual per category. budget and actual columns must sum to
// BUDGET_TOTAL (4270) and ACTUAL_TOTAL (4223).
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', icon: '⌂', budget: 1650, actual: 1650, note: 'Rent, fixed' },
  { id: 'groceries', name: 'Groceries', icon: '◍', budget: 720, actual: 684, note: '4 weekly shops' },
  { id: 'utilities', name: 'Utilities', icon: '≋', budget: 310, actual: 342, note: 'Electric ran high' },
  { id: 'transport', name: 'Transport', icon: '➤', budget: 380, actual: 355, note: 'Fuel + metro' },
  { id: 'dining', name: 'Dining out', icon: '✦', budget: 220, actual: 268, note: 'Two birthdays' },
  { id: 'kids', name: 'Kids & school', icon: '✎', budget: 410, actual: 396, note: 'Lunches + clubs' },
  { id: 'health', name: 'Health', icon: '+', budget: 180, actual: 145, note: 'Pharmacy + dentist' },
  { id: 'fun', name: 'Fun & streaming', icon: '♪', budget: 160, actual: 172, note: 'Cinema + game' },
  { id: 'household', name: 'Household', icon: '▣', budget: 240, actual: 211, note: 'Cleaning + fixes' },
];

export const BUDGET_TOTAL = CATEGORIES.reduce((s, c) => s + c.budget, 0); // 4270
export const ACTUAL_TOTAL = CATEGORIES.reduce((s, c) => s + c.actual, 0); // 4223
export const SAVED = INCOME.total - ACTUAL_TOTAL; // 1627
export const SAVED_PLANNED = INCOME.total - BUDGET_TOTAL; // 1580
export const SAVINGS_RATE = SAVED / INCOME.total; // 0.278

// The 50/30/20 guide against this month's real split. Needs = housing,
// groceries, utilities, transport, kids, health. Wants = dining + fun.
export const SPLIT_503020 = {
  guide: { needs: 50, wants: 30, savings: 20 },
  actual: {
    needs: 3572, // 1650+684+342+355+396+145
    wants: 440, // 268+172
    savings: SAVED,
  },
};

// Every expense of the month. Category subtotals match CATEGORIES.actual;
// the whole log sums to ACTUAL_TOTAL (4223).
export const EXPENSES = [
  { date: '2026-11-01', desc: 'November rent', cat: 'housing', amount: 1650.0 },
  { date: '2026-11-01', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 212.4 },
  { date: '2026-11-02', desc: 'Electric bill — Oct usage', cat: 'utilities', amount: 128.5 },
  { date: '2026-11-03', desc: 'Fuel — Shell, car 1', cat: 'transport', amount: 96.4 },
  { date: '2026-11-04', desc: 'School lunches — November', cat: 'kids', amount: 132.0 },
  { date: '2026-11-05', desc: 'Pharmacy — cold medicine', cat: 'health', amount: 52.3 },
  { date: '2026-11-06', desc: 'Pizza night (Leo’s birthday)', cat: 'dining', amount: 64.2 },
  { date: '2026-11-07', desc: 'Streaming bundle', cat: 'fun', amount: 32.98 },
  { date: '2026-11-08', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 168.9 },
  { date: '2026-11-09', desc: 'Metro passes × 2', cat: 'transport', amount: 120.0 },
  { date: '2026-11-10', desc: 'Water bill', cat: 'utilities', amount: 46.2 },
  { date: '2026-11-11', desc: 'After-school art club', cat: 'kids', amount: 96.0 },
  { date: '2026-11-12', desc: 'Takeaway Thai', cat: 'dining', amount: 58.5 },
  { date: '2026-11-13', desc: 'Cleaning supplies', cat: 'household', amount: 64.15 },
  { date: '2026-11-14', desc: 'Cinema — family film', cat: 'fun', amount: 48.0 },
  { date: '2026-11-15', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 154.3 },
  { date: '2026-11-16', desc: 'Internet — November', cat: 'utilities', amount: 89.0 },
  { date: '2026-11-17', desc: 'Fuel — Shell, car 2', cat: 'transport', amount: 88.75 },
  { date: '2026-11-18', desc: 'Kids’ shoes (Mia)', cat: 'kids', amount: 88.0 },
  { date: '2026-11-19', desc: 'Dentist check-up — Jordan', cat: 'health', amount: 92.7 },
  { date: '2026-11-20', desc: 'Dinner with friends', cat: 'dining', amount: 71.8 },
  { date: '2026-11-21', desc: 'Hardware — tap washer + bulbs', cat: 'household', amount: 82.4 },
  { date: '2026-11-22', desc: 'Weekly shop — GreenMart', cat: 'groceries', amount: 148.4 },
  { date: '2026-11-23', desc: 'Gas bill', cat: 'utilities', amount: 78.3 },
  { date: '2026-11-24', desc: 'School books + stationery', cat: 'kids', amount: 80.0 },
  { date: '2026-11-25', desc: 'Board game — family night', cat: 'fun', amount: 91.02 },
  { date: '2026-11-26', desc: 'Laundry + dry cleaning', cat: 'household', amount: 64.45 },
  { date: '2026-11-27', desc: 'Parking — city centre', cat: 'transport', amount: 49.85 },
  { date: '2026-11-28', desc: 'Farewell lunch (work)', cat: 'dining', amount: 73.5 },
];

export const GOALS = [
  {
    id: 'emergency',
    name: 'Emergency fund',
    target: 9000,
    saved: 6400,
    monthly: 300,
    note: '3 months of essentials — the safety net first.',
  },
  {
    id: 'holiday',
    name: 'Family holiday — July 2027',
    target: 2400,
    saved: 950,
    monthly: 180,
    note: 'A week by the coast, flights included.',
  },
  {
    id: 'fridge',
    name: 'New fridge',
    target: 1100,
    saved: 620,
    monthly: 120,
    note: 'The old one hums like a fridge from 1998.',
  },
];

export const DEBTS = [
  {
    id: 'card',
    name: 'Credit card',
    balance: 2350,
    apr: 22.9,
    payment: 150,
    note: 'The expensive one — clear it first.',
  },
  {
    id: 'car',
    name: 'Car loan',
    balance: 8400,
    apr: 6.9,
    payment: 310,
    note: 'Fixed term, on track.',
  },
];

export const UPCOMING_BILLS = [
  { date: 'Dec 1', desc: 'Rent — December', amount: 1650 },
  { date: 'Dec 5', desc: 'Electric bill (est.)', amount: 130 },
  { date: 'Dec 12', desc: 'Car insurance — quarterly', amount: 96 },
  { date: 'Dec 15', desc: 'Internet — December', amount: 89 },
];

// Six months of spending vs the $4,270 budget line, for the trend chart.
export const TREND = [
  { month: 'Jun', spent: 4180 },
  { month: 'Jul', spent: 4310 },
  { month: 'Aug', spent: 4095 },
  { month: 'Sep', spent: 4260 },
  { month: 'Oct', spent: 4340 },
  { month: 'Nov', spent: 4223 },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id);
}

export function logTotal(rows) {
  return rows.reduce((s, e) => s + e.amount, 0);
}

export function logCategoryTotals(rows) {
  const out = {};
  for (const e of rows) out[e.cat] = (out[e.cat] || 0) + e.amount;
  return out;
}
