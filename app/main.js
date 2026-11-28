// main.js — one job: the shell router and the dashboard page.
// Hash routes: #/ dashboard, #/planner, #/expenses, #/goals, #/debt,
// #/whatif, #/guide. Tool pages load on demand with dynamic import(), so
// the first load stays small; the dashboard renders from data.js directly.

import {
  MONTH, HOUSEHOLD, INCOME, CATEGORIES, BUDGET_TOTAL, ACTUAL_TOTAL,
  SAVED, SAVED_PLANNED, SAVINGS_RATE, EXPENSES, GOALS, DEBTS, TREND,
  UPCOMING_BILLS, SPLIT_503020, categoryById, logTotal,
} from './data.js';
import { money, pct, monthShort } from './format.js';
import { budgetBars, trendChart } from './charts.js';
import { payoff, payoffMonthLabel, goalMonths } from './finance.js';
import { safeToSpend, nextSteps } from './nextsteps.js';

const view = document.getElementById('view');

const ROUTES = {
  '': { title: 'Dashboard', load: renderDashboard },
  planner: { title: 'Planner', load: async (el) => (await import('./planner.js')).renderPlanner(el) },
  expenses: { title: 'Expenses', load: async (el) => (await import('./expenses.js')).renderExpenses(el) },
  goals: { title: 'Goals', load: async (el) => (await import('./goals.js')).renderGoals(el) },
  debt: { title: 'Debt', load: async (el) => (await import('./debt.js')).renderDebt(el) },
  whatif: { title: 'What-if', load: async (el) => (await import('./whatif.js')).renderWhatif(el) },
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
  // Strip figures: the planner's real split, the smallest what-if win
  // (dining back inside budget, pointed at the first goal), next bills.
  const split = SPLIT_503020.actual;
  const dining = categoryById('dining');
  const trimWin = dining.actual - dining.budget;
  const goalNow = goalMonths(GOALS[0].target, GOALS[0].saved, GOALS[0].monthly).months;
  const goalTrim = goalMonths(GOALS[0].target, GOALS[0].saved, GOALS[0].monthly + trimWin).months;
  const billsTotal = UPCOMING_BILLS.reduce((s, b) => s + b.amount, 0);
  // Hero figures: December's safe-to-spend and the three next steps,
  // computed in nextsteps.js from the same data as everything below.
  const safe = safeToSpend();
  const steps = nextSteps();

  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">${MONTH.label} · ${HOUSEHOLD.name}</div>
    <h1>November, at a glance</h1>
    <p>${HOUSEHOLD.members} · take-home pay ${money(INCOME.total)}. Every figure below is
    this household's worked example month — and every tool on this site starts from these numbers.</p>
  </div>

  <div class="card hero">
    <div class="hero-safe">
      <div class="label">Safe to spend · December</div>
      <div class="hero-value">${money(safe.amount)}</div>
      <p>December's ${money(safe.pay)} pay with everything spoken for taken off:
        ${money(safe.bills)} of bills due, ${money(safe.needs)} of needs still to buy,
        ${money(safe.debt)} of debt minimums and ${money(safe.goals)} of savings promised.
        What is left is genuinely free — wants and all.</p>
    </div>
    <div class="hero-steps">
      <div class="label">Next steps</div>
      <ol class="next-list">
        <li><b>${steps.bills.first.date} — ring-fence ${money(steps.bills.total)}.</b>
          ${steps.bills.first.desc.split(' — ')[0]} (${money(steps.bills.first.amount)}) lands first;
          all ${steps.bills.count} December bills are due by Dec 15, and every one is planned for.</li>
        <li><b>Payday — move ${money(steps.savings.total)} to the goals.</b>
          The ${steps.savings.fund.name.toLowerCase()} reaches ${money(steps.savings.after)} of
          ${money(steps.savings.fund.target)}
          (${Math.round(steps.savings.after / steps.savings.fund.target * 100)}%) — savings leave
          before spending starts. <a href="#/goals">Goals →</a></li>
        <li><b>This month — hold ${steps.debt.over.name.toLowerCase()} to budget, send the
          ${money(steps.debt.extra)} to the card.</b>
          At ${money(steps.debt.card.payment + steps.debt.extra)}/mo the card clears in
          ${steps.debt.boosted.months} months (${payoffMonthLabel(steps.debt.boosted.months)})
          instead of ${steps.debt.base.months} — ${steps.debt.base.months - steps.debt.boosted.months}
          months sooner and ${money(Math.round(steps.debt.base.interest - steps.debt.boosted.interest))}
          less interest. <a href="#/debt">Payoff tool →</a></li>
      </ol>
    </div>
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

  <div class="card strip">
    <div class="strip-cell">
      <div class="strip-label">Planner · November's real split</div>
      <div class="minibar" role="img" aria-label="Income split bar">
        <span class="seg needs" style="width:${(split.needs / INCOME.total * 100).toFixed(1)}%"></span><span class="seg wants" style="width:${(split.wants / INCOME.total * 100).toFixed(1)}%"></span><span class="seg save" style="width:${(split.savings / INCOME.total * 100).toFixed(1)}%"></span>
      </div>
      <p>Needs <b>${Math.round(split.needs / INCOME.total * 100)}%</b> · wants
        <b>${Math.round(split.wants / INCOME.total * 100)}%</b> · savings
        <b>${Math.round(split.savings / INCOME.total * 100)}%</b> — the 50/30/20 guide,
        bent by rent. <a href="#/planner">Open the planner →</a></p>
    </div>
    <div class="strip-cell">
      <div class="strip-label">What-if · the smallest useful cut</div>
      <p>Dining back inside its ${money(dining.budget)} budget frees <b>${money(trimWin)} a month</b> —
        the ${GOALS[0].name.toLowerCase()} lands <b>${goalNow - goalTrim} month sooner</b>
        (${payoffMonthLabel(goalTrim)} instead of ${payoffMonthLabel(goalNow)}).
        <a href="#/whatif">Try the simulator →</a></p>
    </div>
    <div class="strip-cell">
      <div class="strip-label">Coming up · December</div>
      <p>${UPCOMING_BILLS.slice(0, 2).map((b) => `<b>${b.date}</b> ${b.desc.split(' — ')[0]} ${money(b.amount)}`).join(' · ')} —
        <b>${money(billsTotal)}</b> due before Dec 15, all of it already planned for.</p>
    </div>
  </div>

  <div class="grid main" style="margin-top:12px">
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
      <div class="card" style="margin-top:12px">
        <div class="card-head"><h2>Spending trend</h2><a href="#/expenses">Full log →</a></div>
        <p class="sub">Six months of spending against the ${money(BUDGET_TOTAL)} budget line.</p>
        ${trendChart(TREND, BUDGET_TOTAL)}
      </div>
      <div class="card" style="margin-top:12px">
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
      <div class="card" style="margin-top:12px">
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
      <div class="card" style="margin-top:12px">
        <h2>Coming up in December</h2>
        <p class="sub">Bills already on the calendar — nothing sneaks up.</p>
        <ul class="bills">
          ${UPCOMING_BILLS.map((b) => `<li><span><span class="when">${b.date}</span> · ${b.desc}</span><b>${money(b.amount)}</b></li>`).join('')}
          <li><span><b>Total due before Dec 15</b></span><b>${money(UPCOMING_BILLS.reduce((s, b) => s + b.amount, 0))}</b></li>
        </ul>
      </div>
      <div class="card" style="margin-top:12px">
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
