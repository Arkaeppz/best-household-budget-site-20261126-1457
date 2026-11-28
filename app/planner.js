// planner.js — one job: the 50/30/20 budget planner page.
// Linked sliders that always sum to 100%, a live dollar split, and a
// comparison against this household's real November split.

import { INCOME, SPLIT_503020, CATEGORIES } from './data.js';
import { money, pct } from './format.js';
import { splitDonut } from './donut.js';

// Split an income into needs/wants/savings shares (percent inputs).
// Local to the planner — the only page that splits by percent — so the
// first load's shared maths module does not carry it.
function splitIncome(income, needsPct, wantsPct, savingsPct) {
  const inc = Number(income) || 0;
  return {
    needs: (inc * needsPct) / 100,
    wants: (inc * wantsPct) / 100,
    savings: (inc * savingsPct) / 100,
  };
}

const PRESETS = {
  '50/30/20 guide': [50, 30, 20],
  'Tight needs (60/20/20)': [60, 20, 20],
  'High saver (60/10/30)': [60, 10, 30],
};

export function renderPlanner(el) {
  const state = { income: INCOME.total, needs: 50, wants: 30, savings: 20 };
  const actual = SPLIT_503020.actual;
  const actualTotal = actual.needs + actual.wants + actual.savings;

  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">Tool · Budget planner</div>
    <h1>The 50/30/20 planner</h1>
    <p>Split your take-home pay into needs, wants and savings. The sliders stay
    linked — move one and the others adjust so the plan always adds up to 100%.
    Below, your plan sits next to this household's real November split.</p>
  </div>
  <div class="grid main">
    <div class="card">
      <h2>Your plan</h2>
      <p class="sub">Start from the guide, then drag to fit your life.</p>
      <div class="field">
        <label for="pl-income">Monthly take-home pay</label>
        <input id="pl-income" type="number" min="0" step="10" value="${state.income}">
        <div class="hint">Pre-filled with this household's November pay: ${money(INCOME.total)}.</div>
      </div>
      <div id="pl-sliders"></div>
      <div class="btnrow">
        ${Object.keys(PRESETS).map((name) =>
          `<button class="btn secondary" data-preset="${name}">${name}</button>`).join('')}
      </div>
      <div id="pl-verdict"></div>
    </div>
    <div class="card">
      <h2>Where the money goes</h2>
      <p class="sub">Your plan, in dollars — live as you drag.</p>
      <div id="pl-donut"></div>
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2>Plan vs this household's real November</h2>
    <p class="sub">Needs here are housing, groceries, utilities, transport, kids &amp; school and
    health. Wants are dining out plus fun &amp; streaming. Savings are what was left.</p>
    <div id="pl-compare"></div>
  </div>`;

  const incomeInput = el.querySelector('#pl-income');
  const slidersBox = el.querySelector('#pl-sliders');
  const donutBox = el.querySelector('#pl-donut');
  const verdictBox = el.querySelector('#pl-verdict');
  const compareBox = el.querySelector('#pl-compare');

  const KEYS = [
    { key: 'needs', label: 'Needs', color: '#2e7d5b', hint: 'Rent, groceries, bills, transport' },
    { key: 'wants', label: 'Wants', color: '#d97706', hint: 'Eating out, fun, streaming' },
    { key: 'savings', label: 'Savings', color: '#2f5d8a', hint: 'Emergency fund, goals, extra debt payments' },
  ];

  slidersBox.innerHTML = KEYS.map((k) => `
    <div class="field">
      <div class="slider-row"><label for="pl-${k.key}">${k.label} <span>— ${k.hint}</span></label>
      <output id="pl-out-${k.key}"></output></div>
      <input id="pl-${k.key}" type="range" min="0" max="80" step="1" value="${state[k.key]}" aria-label="${k.label} percent">
    </div>`).join('');

  function draw() {
    const split = splitIncome(state.income, state.needs, state.wants, state.savings);
    for (const k of KEYS) {
      const slider = el.querySelector('#pl-' + k.key);
      slider.value = state[k.key];
      el.querySelector('#pl-out-' + k.key).textContent = state[k.key] + '% · ' + money(split[k.key]);
    }
    donutBox.innerHTML = splitDonut(
      KEYS.map((k) => ({ label: k.label, value: split[k.key], color: k.color })),
      money(state.income),
      'take-home pay',
    );
    const needsGap = actual.needs - split.needs;
    const saveGap = split.savings - actual.savings;
    verdictBox.innerHTML = `<div class="callout${needsGap <= 0 ? ' green' : ''}">
      <b>${needsGap <= 0 ? 'Your plan covers real needs.' : 'Needs run ' + money(needsGap) + ' over the guide.'}</b>
      This household's actual needs are ${money(actual.needs)} (${pct(actual.needs / actualTotal)} of income) —
      rent is heavy, so wants stay lean at ${money(actual.wants)} (${pct(actual.wants / actualTotal)}).
      ${saveGap >= 0
        ? 'Your plan saves ' + money(saveGap) + ' more a month than November did.'
        : 'November saved ' + money(-saveGap) + ' more than this plan — the guide bends, the savings don’t have to.'}
    </div>`;
    compareBox.innerHTML = `<table>
      <thead><tr><th></th><th class="num">Your plan</th><th class="num">November actual</th><th class="num">Difference</th></tr></thead>
      <tbody>
        ${KEYS.map((k) => {
          const a = actual[k.key];
          const diff = split[k.key] - a;
          return `<tr><td>${k.label}</td><td class="num">${money(split[k.key])} (${state[k.key]}%)</td>
            <td class="num">${money(a)} (${pct(a / actualTotal)})</td>
            <td class="num">${diff >= 0 ? '+' : '−'}${money(Math.abs(diff))}</td></tr>`;
        }).join('')}
        <tr class="total"><td>Income</td><td class="num">${money(state.income)}</td>
          <td class="num">${money(actualTotal)}</td><td class="num">—</td></tr>
      </tbody></table>`;
  }

  // Linked sliders: moving one takes the difference from the other two,
  // in proportion to their current shares, so the total stays 100.
  for (const k of KEYS) {
    el.querySelector('#pl-' + k.key).addEventListener('input', (ev) => {
      const target = Number(ev.target.value);
      const others = KEYS.filter((o) => o.key !== k.key);
      const delta = target - state[k.key];
      const otherTotal = others.reduce((s, o) => s + state[o.key], 0);
      if (otherTotal > 0) {
        for (const o of others) state[o.key] = Math.max(0, state[o.key] - delta * (state[o.key] / otherTotal));
      } else {
        for (const o of others) state[o.key] = Math.max(0, state[o.key] - delta / 2);
      }
      state[k.key] = target;
      // Fix rounding drift so the three always sum to exactly 100.
      const sum = state.needs + state.wants + state.savings;
      if (sum !== 100) state.savings = Math.max(0, state.savings + (100 - sum));
      draw();
    });
  }

  incomeInput.addEventListener('input', () => {
    state.income = Math.max(0, Number(incomeInput.value) || 0);
    draw();
  });

  el.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [n, w, s] = PRESETS[btn.dataset.preset];
      state.needs = n; state.wants = w; state.savings = s;
      draw();
    });
  });

  draw();
}
