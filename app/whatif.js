// whatif.js — one job: the what-if savings simulator page.
// Sliders trim three flexible categories by a percent and add an extra
// monthly saving; every output — freed money, the new savings rate, and a
// chosen goal's finish date — recomputes live from the same November
// figures the dashboard shows, so the simulation can never drift from
// the rest of the site.

import { INCOME, ACTUAL_TOTAL, SAVED, SAVINGS_RATE, GOALS, categoryById } from './data.js';
import { money, pct } from './format.js';
import { goalMonths, payoffMonthLabel } from './finance.js';

// The categories a household can actually trim mid-month: food at home,
// food out, and fun. Housing, bills and the kids are not slider material.
const TRIMS = [
  { id: 'dining', label: 'Dining out', max: 50, hint: 'Two birthdays in November — the easiest win' },
  { id: 'groceries', label: 'Groceries', max: 30, hint: 'Meal plans and one less top-up shop' },
  { id: 'fun', label: 'Fun & streaming', max: 50, hint: 'Pause a subscription, keep the cinema' },
];

export function renderWhatif(el) {
  const state = { dining: 0, groceries: 0, fun: 0, extra: 0, goal: GOALS[0].id };

  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">Tool · What-if simulator</div>
    <h1>What if we trimmed a little?</h1>
    <p>Small cuts, answered in real numbers. Drag the sliders and watch what a
    trim does to this household's savings rate — and to the day a goal lands.
    Everything starts from November's real figures: ${money(ACTUAL_TOTAL)} spent,
    ${money(SAVED)} saved, a ${pct(SAVINGS_RATE)} savings rate.</p>
  </div>
  <div class="grid main">
    <div class="card">
      <h2>The trims</h2>
      <p class="sub">Percentages come off November's actual spending in each category.</p>
      <div id="wi-trims"></div>
      <div class="field">
        <div class="slider-row"><label for="wi-extra">Extra saving <span>— on top, every month</span></label>
        <output id="wi-out-extra"></output></div>
        <input id="wi-extra" type="range" min="0" max="300" step="10" value="0" aria-label="Extra saving per month">
      </div>
      <div class="field">
        <label for="wi-goal">Send the freed money to</label>
        <select id="wi-goal">
          ${GOALS.map((g) => `<option value="${g.id}">${g.name}</option>`).join('')}
        </select>
        <div class="hint">The finish date on the right tracks this goal.</div>
      </div>
    </div>
    <div class="card">
      <h2>What changes</h2>
      <p class="sub">Live — no button to press, no page to reload.</p>
      <div id="wi-result"></div>
      <div id="wi-table"></div>
    </div>
  </div>`;

  const trimsBox = el.querySelector('#wi-trims');
  const extraSlider = el.querySelector('#wi-extra');
  const extraOut = el.querySelector('#wi-out-extra');
  const goalSelect = el.querySelector('#wi-goal');
  const resultBox = el.querySelector('#wi-result');
  const tableBox = el.querySelector('#wi-table');

  trimsBox.innerHTML = TRIMS.map((t) => {
    const cat = categoryById(t.id);
    return `<div class="field">
      <div class="slider-row"><label for="wi-${t.id}">${t.label} <span>— ${t.hint}</span></label>
      <output id="wi-out-${t.id}"></output></div>
      <input id="wi-${t.id}" type="range" min="0" max="${t.max}" step="5" value="0" aria-label="Trim ${t.label} by percent">
      <div class="hint">November actual: ${money(cat.actual)} of a ${money(cat.budget)} budget.</div>
    </div>`;
  }).join('');

  function draw() {
    let freed = state.extra;
    const rows = TRIMS.map((t) => {
      const cat = categoryById(t.id);
      const cut = (cat.actual * state[t.id]) / 100;
      freed += cut;
      el.querySelector('#wi-out-' + t.id).textContent =
        state[t.id] + '% · frees ' + money(Math.round(cut));
      return { name: t.label, now: cat.actual, after: cat.actual - cut, cut };
    });
    extraOut.textContent = money(state.extra) + '/mo';

    const newSpent = ACTUAL_TOTAL - (freed - state.extra);
    const newSaved = SAVED + freed;
    const newRate = newSaved / INCOME.total;

    const goal = GOALS.find((g) => g.id === state.goal);
    const nowPlan = goalMonths(goal.target, goal.saved, goal.monthly);
    const newPlan = goalMonths(goal.target, goal.saved, goal.monthly + freed);
    const sooner = nowPlan.months - newPlan.months;

    resultBox.innerHTML = `<div class="result-box">
      <h3>Freed every month</h3>
      <p class="big">${money(Math.round(freed))}</p>
      <p>Spending drops to <b>${money(Math.round(newSpent))}</b> and savings rise to
        <b>${money(Math.round(newSaved))}</b> a month — a savings rate of
        <b>${pct(newRate)}</b>, up from ${pct(SAVINGS_RATE)}.
        Over a year that is <b>${money(Math.round(freed * 12))}</b> more saved.</p>
      <p><b>${goal.name}:</b> at ${money(goal.monthly)}/mo it lands
        <b>${payoffMonthLabel(nowPlan.months)}</b> (${nowPlan.months} months).
        With the freed money added it lands <b>${payoffMonthLabel(newPlan.months)}</b>
        (${newPlan.months} months)${sooner > 0
          ? ` — <b>${sooner} month${sooner === 1 ? '' : 's'} sooner</b>.`
          : ' — move a slider to pull it closer.'}</p>
    </div>`;

    tableBox.innerHTML = `<table style="margin-top:14px">
      <thead><tr><th>Category</th><th class="num">November</th><th class="num">After trim</th><th class="num">Frees</th></tr></thead>
      <tbody>
        ${rows.map((r) => `<tr><td>${r.name}</td><td class="num">${money(r.now)}</td>
          <td class="num">${money(Math.round(r.after))}</td><td class="num">${money(Math.round(r.cut))}</td></tr>`).join('')}
        <tr class="total"><td>Extra saving</td><td class="num">—</td>
          <td class="num">—</td><td class="num">${money(state.extra)}</td></tr>
      </tbody></table>`;
  }

  for (const t of TRIMS) {
    el.querySelector('#wi-' + t.id).addEventListener('input', (ev) => {
      state[t.id] = Number(ev.target.value);
      draw();
    });
  }
  extraSlider.addEventListener('input', () => {
    state.extra = Number(extraSlider.value);
    draw();
  });
  goalSelect.addEventListener('change', () => {
    state.goal = goalSelect.value;
    draw();
  });

  draw();
}
