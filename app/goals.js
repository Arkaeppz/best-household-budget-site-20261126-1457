// goals.js — one job: the savings-goals page.
// Three live goals with progress bars, plus a calculator that turns any
// target / saved / monthly-saving trio into a finish date.

import { GOALS } from './data.js';
import { money, monthYear } from './format.js';
import { goalMonths, goalMonthlyNeeded, payoffMonthLabel } from './finance.js';

export function renderGoals(el) {
  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">Tool · Savings goals</div>
    <h1>Three goals, all moving</h1>
    <p>Each goal shows what is saved, what is left, and the month it lands at
    the current pace. Change any number in the calculator and the finish date
    moves with it.</p>
  </div>
  <div class="grid main">
    <div class="card">
      <h2>Your goals</h2>
      <p class="sub">November 2026 — the emergency fund comes first, always.</p>
      <div id="go-list"></div>
    </div>
    <div class="card">
      <h2>Goal calculator</h2>
      <p class="sub">How long until you get there — or what to save to get there by a date.</p>
      <div class="field">
        <label for="go-goal">Start from a goal</label>
        <select id="go-goal">
          ${GOALS.map((g) => `<option value="${g.id}">${g.name}</option>`).join('')}
          <option value="custom">Custom goal…</option>
        </select>
      </div>
      <div class="field">
        <label for="go-target">Target amount ($)</label>
        <input id="go-target" type="number" min="0" step="10" value="${GOALS[0].target}">
      </div>
      <div class="field">
        <label for="go-saved">Already saved ($)</label>
        <input id="go-saved" type="number" min="0" step="10" value="${GOALS[0].saved}">
      </div>
      <div class="field">
        <label for="go-monthly">Saving per month ($)</label>
        <input id="go-monthly" type="number" min="0" step="10" value="${GOALS[0].monthly}">
      </div>
      <div class="field">
        <label for="go-deadline">Or: finish within (months)</label>
        <input id="go-deadline" type="number" min="1" step="1" value="9">
        <div class="hint">Change this to see the monthly amount a deadline needs.</div>
      </div>
      <div id="go-result"></div>
    </div>
  </div>`;

  const listBox = el.querySelector('#go-list');
  listBox.innerHTML = GOALS.map((g) => {
    const left = g.target - g.saved;
    const { months } = goalMonths(g.target, g.saved, g.monthly);
    const done = payoffMonthLabel(months);
    const pc = Math.round((g.saved / g.target) * 100);
    return `<div class="goal">
      <div class="goal-top"><b>${g.name}</b><span>${money(g.saved)} of ${money(g.target)} · ${pc}%</span></div>
      <div class="goal-track"><div class="goal-fill" style="width:${pc}%"></div></div>
      <div class="goal-meta"><b>${money(left)}</b> to go · <b>${money(g.monthly)}/mo</b> ·
        done in <b>${months} months (${done})</b><br>${g.note}</div>
    </div>`;
  }).join('');

  const targetInput = el.querySelector('#go-target');
  const savedInput = el.querySelector('#go-saved');
  const monthlyInput = el.querySelector('#go-monthly');
  const deadlineInput = el.querySelector('#go-deadline');
  const goalSelect = el.querySelector('#go-goal');
  const resultBox = el.querySelector('#go-result');

  function draw() {
    const target = Number(targetInput.value) || 0;
    const saved = Number(savedInput.value) || 0;
    const monthly = Number(monthlyInput.value) || 0;
    const deadline = Number(deadlineInput.value) || 0;
    const { months, remaining } = goalMonths(target, saved, monthly);
    if (remaining <= 0) {
      resultBox.innerHTML = `<div class="result-box"><h3>Goal reached 🎉</h3>
        <p>You have saved <b>${money(saved)}</b> against a ${money(target)} target — nothing left to save.</p></div>`;
      return;
    }
    const needed = goalMonthlyNeeded(target, saved, deadline);
    const finish = months === Infinity ? '—' : payoffMonthLabel(months);
    resultBox.innerHTML = `<div class="result-box">
      <h3>At ${money(monthly)} a month</h3>
      <p class="big">${months === Infinity ? 'Never — save more than $0 a month' : months + ' months · done ' + finish}</p>
      <p><b>${money(remaining)}</b> left to save.</p>
      <p>To finish in <b>${deadline} months</b> instead, save
        <b>${money(Math.ceil(needed))} a month</b>${monthly > 0 && needed > monthly
        ? ` — ${money(Math.ceil(needed - monthly))} more than now` : '.'}</p>
    </div>`;
  }

  goalSelect.addEventListener('change', () => {
    const g = GOALS.find((x) => x.id === goalSelect.value);
    if (!g) return;
    targetInput.value = g.target;
    savedInput.value = g.saved;
    monthlyInput.value = g.monthly;
    deadlineInput.value = goalMonths(g.target, g.saved, g.monthly).months;
    draw();
  });
  [targetInput, savedInput, monthlyInput, deadlineInput].forEach((input) =>
    input.addEventListener('input', draw));

  draw();
}
