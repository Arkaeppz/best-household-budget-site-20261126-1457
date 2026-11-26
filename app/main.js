// main.js — one job: the shell router and the dashboard page.
// Hash routes: #/ dashboard, #/planner, #/expenses, #/goals, #/debt, #/guide.
// Tool pages load on demand with dynamic import(), so the first load stays
// small; the dashboard renders from data.js directly.

import {
  MONTH, HOUSEHOLD, INCOME, CATEGORIES, BUDGET_TOTAL, ACTUAL_TOTAL,
  SAVED, SAVED_PLANNED, SAVINGS_RATE, EXPENSES, GOALS, DEBTS, TREND,
  UPCOMING_BILLS, categoryById, logTotal,
} from './data.js';
import { money, pct, monthShort } from './format.js';
import { budgetBars, trendChart } from './charts.js';
import { payoff, payoffMonthLabel } from './finance.js';

const view = document.getElementById('view');

const ROUTES = {
  '': { title: 'Dashboard', load: renderDashboard },
  planner: { title: 'Planner', load: async (el) => (await import('./planner.js')).renderPlanner(el) },
  expenses: { title: 'Expenses', load: async (el) => (await import('./expenses.js')).renderExpenses(el) },
  goals: { title: 'Goals', load: async (el) => (await import('./goals.js')).renderGoals(el) },
  debt: { title: 'Debt', load: async (el) => (await import('./debt.js')).renderDebt(el) },
  guide: { title: 'Guide', load: async (el) => (await import('./guide.js')).renderGuide(el) },
};

function route() {
  const hash = (location.hash || '#/').replace(/^#\/?/, '');
  const key = Object.hasOwn(ROUTES, hash) ? hash : '';
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === key);
  });
  document.title = ROUTES[key].title + ' · HomeLedger — Household money HQ';
  view.innerHTML = '';
  ROUTES[key].load(view);
}

window.addEventListener('hashchange', route);

function renderDashboard(el) {
  const over = CATEGORIES.filter((c) => c.actual > c.budget);
  const overTotal = over.reduce((s, c) => s + (c.actual - c.budget), 0);
  const under = CATEGORIES.filter((c) => c.actual < c.budget);
  const underTotal = under.reduce((s, c) => s + (c.budget - c.actual), 0);
  const cardPlan = payoff(DEBTS[0].balance, DEBTS[0].apr, DEBTS[0].payment);
  const recent = [...EXPENSES].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const maxBar = Math.max(...CATEGORIES.map((c) => Math.max(c.budget, c.actual)));

  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">${MONTH.label} · ${HOUSEHOLD.name}</div>
    <h1>November, at a glance</h1>
    <p>${HOUSEHOLD.members}. Take-home pay ${money(INCOME.total)} — every dollar below
    is real money from this household's worked example month, and every tool on this
    site starts from these numbers.</p>
  </div>

  <div class="grid cols-4">
    <div class="card stat"><div class="label">Income</div>
      <div class="value">${money(INCOME.total)}</div>
      <div class="note">Salaries ${money(5730)} + market stall ${money(120)}</div></div>
    <div class="card stat"><div class="label">Spent</div>
      <div class="value">${money(ACTUAL_TOTAL)}</div>
      <div class="note">Budgeted ${money(BUDGET_TOTAL)} · <b>${money(BUDGET_TOTAL - ACTUAL_TOTAL)} under</b></div></div>
    <div class="card stat"><div class="label">Saved</div>
      <div class="value green">${money(SAVED)}</div>
      <div class="note">Planned ${money(SAVED_PLANNED)} · beat it by <b>${money(SAVED - SAVED_PLANNED)}</b></div></div>
    <div class="card stat"><div class="label">Savings rate</div>
      <div class="value green">${pct(SAVINGS_RATE)}</div>
      <div class="note">Guide asks 20% · <b>7.8 pts clear</b></div></div>
  </div>

  <div class="grid main" style="margin-top:16px">
    <div>
      <div class="card">
        <div class="card-head"><h2>Budget vs actual</h2>
          <span class="pill ${over.length ? 'amber' : 'green'}">${over.length} over · ${under.length} under</span></div>
        <p class="sub">Nine categories, November 2026. Dark bar = spent, pale bar = budgeted.</p>
        ${budgetBars(CATEGORIES.map((c) => ({ label: c.name, budget: c.budget, actual: c.actual })), maxBar)}
        <div class="callout"><b>${over.map((c) => c.name).join(', ')}</b> ran over by
          ${money(overTotal)} in total — ${over.map((c) => c.note.toLowerCase()).join('; ')}.
          Five categories came in ${money(underTotal)} under and covered it.</div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h2>Spending trend</h2><a href="#/expenses">Full log →</a></div>
        <p class="sub">Six months of spending against the ${money(BUDGET_TOTAL)} budget line.</p>
        ${trendChart(TREND, BUDGET_TOTAL)}
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h2>Latest expenses</h2><a href="#/expenses">All 29 →</a></div>
        <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
        <tbody>
          ${recent.map((r) => `<tr><td>${monthShort(r.date)}</td><td>${r.desc}</td>
            <td><span class="cat-tag">${categoryById(r.cat).name}</span></td>
            <td class="num">${money(r.amount, true)}</td></tr>`).join('')}
        </tbody></table>
      </div>
    </div>
    <div>
      <div class="card">
        <div class="card-head"><h2>Savings goals</h2><a href="#/goals">Calculator →</a></div>
        <p class="sub">${money(GOALS.reduce((s, g) => s + g.monthly, 0))} a month across three goals.</p>
        ${GOALS.map((g) => {
          const pc = Math.round((g.saved / g.target) * 100);
          return `<div class="goal">
            <div class="goal-top"><b>${g.name}</b><span>${money(g.saved)} of ${money(g.target)}</span></div>
            <div class="goal-track"><div class="goal-fill" style="width:${pc}%"></div></div>
            <div class="goal-meta">${pc}% · <b>${money(g.target - g.saved)}</b> to go at ${money(g.monthly)}/mo</div>
          </div>`;
        }).join('')}
      </div>
      <div class="card" style="margin-top:16px">
        <div class="card-head"><h2>Debt snapshot</h2><a href="#/debt">Payoff tool →</a></div>
        <p class="sub">Highest interest first — the avalanche.</p>
        <ul class="bills">
          ${DEBTS.map((d) => {
            const plan = payoff(d.balance, d.apr, d.payment);
            return `<li><span>${d.name} · ${d.apr}% APR</span><b>${money(d.balance)}</b></li>`;
          }).join('')}
        </ul>
        <div class="callout"><b>Credit card: debt-free ${cardPlan ? payoffMonthLabel(cardPlan.months) : '—'}.</b>
          ${money(DEBTS[0].payment)}/mo at ${DEBTS[0].apr}% costs
          ${cardPlan ? money(Math.round(cardPlan.interest)) : '—'} of interest.
          <a href="#/debt">See what $50 more buys →</a></div>
      </div>
      <div class="card" style="margin-top:16px">
        <h2>Coming up in December</h2>
        <p class="sub">Bills already on the calendar — nothing sneaks up.</p>
        <ul class="bills">
          ${UPCOMING_BILLS.map((b) => `<li><span><span class="when">${b.date}</span> · ${b.desc}</span><b>${money(b.amount)}</b></li>`).join('')}
          <li><span><b>Total due before Dec 15</b></span><b>${money(UPCOMING_BILLS.reduce((s, b) => s + b.amount, 0))}</b></li>
        </ul>
      </div>
      <div class="card" style="margin-top:16px">
        <h2>Start here</h2>
        <p class="sub">New to budgeting? Ten minutes, in order.</p>
        <div class="btnrow">
          <a class="btn" href="#/planner">Plan my month</a>
          <a class="btn secondary" href="#/guide">Read the guide</a>
        </div>
      </div>
    </div>
  </div>`;

  // Sanity line the dashboard itself checks: the log must equal the cards
  // (compared in whole cents — float addition of the 29 amounts wobbles).
  const check = logTotal(EXPENSES);
  if (Math.round(check * 100) !== ACTUAL_TOTAL * 100) {
    const warn = document.createElement('p');
    warn.textContent = `Data check: expense log totals ${money(check)} but categories total ${money(ACTUAL_TOTAL)}.`;
    warn.style.cssText = 'color:var(--red);font-weight:700';
    el.prepend(warn);
  }
}

route();
