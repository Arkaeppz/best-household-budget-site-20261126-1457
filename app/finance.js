// finance.js — one job: the money maths every tool shares, so the
// dashboard, the planner and the calculators can never disagree.
// All payoff/goal maths is pure functions of its inputs — no dates from
// the clock, so the same inputs always give the same answers.

import { monthYear } from './format.js';

// Debt payoff: how many monthly payments of `payment` clear `balance` at
// `aprPct` percent a year. Returns null when the payment never covers the
// interest (the balance would grow forever).
export function payoff(balance, aprPct, payment) {
  const b = Number(balance), p = Number(payment);
  const r = Number(aprPct) / 100 / 12;
  if (!(b > 0) || !(p > 0) || !(r >= 0)) return null;
  if (r === 0) {
    const months = Math.ceil(b / p);
    return { months, totalPaid: b, interest: 0, lastPayment: b - (months - 1) * p };
  }
  if (p <= b * r) return null; // never pays off
  const months = Math.ceil(-Math.log(1 - (r * b) / p) / Math.log(1 + r));
  // Exact last payment: balance after (months-1) payments, plus one month interest.
  let bal = b;
  for (let i = 0; i < months - 1; i++) bal = bal * (1 + r) - p;
  const finalPayment = bal * (1 + r);
  const totalPaid = (months - 1) * p + finalPayment;
  return { months, totalPaid, interest: totalPaid - b, lastPayment: finalPayment };
}

// "Debt-free by …" from the example month (November 2026) plus n months.
export function payoffMonthLabel(months, startYear = 2026, startMonthIndex = 10) {
  const total = startYear * 12 + startMonthIndex + months;
  return monthYear(Math.floor(total / 12), total % 12);
}

// Savings goal: months left at `monthly`, and the monthly amount needed to
// finish in `months` months.
export function goalMonths(target, saved, monthly) {
  const remaining = Number(target) - Number(saved);
  if (remaining <= 0) return { months: 0, remaining: 0 };
  if (!(Number(monthly) > 0)) return { months: Infinity, remaining };
  return { months: Math.ceil(remaining / Number(monthly)), remaining };
}

export function goalMonthlyNeeded(target, saved, months) {
  const remaining = Number(target) - Number(saved);
  if (remaining <= 0) return 0;
  if (!(Number(months) > 0)) return Infinity;
  return remaining / Number(months);
}

// Split an income into needs/wants/savings shares (percent inputs).
export function splitIncome(income, needsPct, wantsPct, savingsPct) {
  const inc = Number(income) || 0;
  return {
    needs: (inc * needsPct) / 100,
    wants: (inc * wantsPct) / 100,
    savings: (inc * savingsPct) / 100,
  };
}
