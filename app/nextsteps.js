// nextsteps.js — one job: December's safe-to-spend figure and the three
// next steps on the dashboard, every number computed from data.js (with
// finance.js for the payoff maths) so the hero agrees with the tools.

import {
  INCOME, UPCOMING_BILLS, GOALS, DEBTS, CATEGORIES, categoryById,
} from './data.js';
import { payoff } from './finance.js';

// The needs categories — the same list data.js uses for its 50/30/20 split.
const NEEDS = ['housing', 'groceries', 'utilities', 'transport', 'kids', 'health'];

// One December bill by the word its description starts with (0 if absent).
function billAmount(startsWith) {
  const bill = UPCOMING_BILLS.find((b) => b.desc.toLowerCase().startsWith(startsWith));
  return bill ? bill.amount : 0;
}

// Safe to spend: December's pay minus the bills due, the rest of the
// month's needs at budget (needs budgets less the rent, electric and
// internet already in the bills list), debt minimums, savings promised.
export function safeToSpend() {
  const pay = INCOME.total;
  const bills = UPCOMING_BILLS.reduce((s, b) => s + b.amount, 0);
  const needsBudget = NEEDS.reduce((s, id) => s + categoryById(id).budget, 0);
  const needsInBills = categoryById('housing').budget
    + billAmount('electric') + billAmount('internet');
  const needs = needsBudget - needsInBills;
  const debt = DEBTS.reduce((s, d) => s + d.payment, 0);
  const goals = GOALS.reduce((s, g) => s + g.monthly, 0);
  return { amount: pay - bills - needs - debt - goals, pay, bills, needs, debt, goals };
}

// The three next steps: the December bills (the first sets the date),
// the payday savings move, and last month's biggest overspend sent to
// the most expensive debt.
export function nextSteps() {
  const first = UPCOMING_BILLS[0];
  const billsTotal = UPCOMING_BILLS.reduce((s, b) => s + b.amount, 0);
  const fund = GOALS[0];
  const over = CATEGORIES
    .filter((c) => c.actual > c.budget)
    .sort((a, b) => (b.actual - b.budget) - (a.actual - a.budget))[0];
  const card = DEBTS[0];
  const extra = over.actual - over.budget;
  return {
    bills: { first, total: billsTotal, count: UPCOMING_BILLS.length },
    savings: { fund, after: fund.saved + fund.monthly, total: GOALS.reduce((s, g) => s + g.monthly, 0) },
    debt: {
      over, extra, card,
      base: payoff(card.balance, card.apr, card.payment),
      boosted: payoff(card.balance, card.apr, card.payment + extra),
    },
  };
}
