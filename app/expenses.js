// expenses.js — one job: the expense log page.
// The full November log (29 entries, $4,223), filterable by category, with a
// working add-expense form that updates the totals live. State lives in
// memory; the seeded month always sums to the dashboard's actuals.

import { EXPENSES, CATEGORIES, categoryById, logTotal, logCategoryTotals } from './data.js';
import { money, monthShort } from './format.js';

export function renderExpenses(el) {
  const rows = EXPENSES.map((e) => ({ ...e }));
  let filter = 'all';

  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">Tool · Expense log</div>
    <h1>Every dollar, logged</h1>
    <p>November's 29 expenses, exactly as they happened. Filter by category, or
    add one of your own — the totals update the moment you save it.</p>
  </div>
  <div class="grid main">
    <div class="card">
      <div class="toolbar">
        <div class="field">
          <label for="ex-filter">Show category</label>
          <select id="ex-filter">
            <option value="all">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>&nbsp;</label>
          <div id="ex-count" style="padding:9px 0;font-size:14.5px"></div>
        </div>
      </div>
      <div id="ex-table"></div>
    </div>
    <div>
      <div class="card">
        <h2>Add an expense</h2>
        <p class="sub">It joins the log below and the month total at once.</p>
        <form id="ex-form">
          <div class="field">
            <label for="ex-date">Date</label>
            <input id="ex-date" type="date" value="2026-11-29" required>
          </div>
          <div class="field">
            <label for="ex-desc">What was it?</label>
            <input id="ex-desc" type="text" placeholder="e.g. Farmers market" maxlength="60" required>
          </div>
          <div class="field">
            <label for="ex-cat">Category</label>
            <select id="ex-cat">
              ${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="ex-amount">Amount ($)</label>
            <input id="ex-amount" type="number" min="0.01" step="0.01" placeholder="0.00" required>
          </div>
          <div class="btnrow"><button class="btn" type="submit">Add to the log</button></div>
          <p id="ex-msg" class="hint" role="status"></p>
        </form>
      </div>
      <div class="card" style="margin-top:16px">
        <h2>Category totals</h2>
        <p class="sub">Live — they move when you add an expense.</p>
        <div id="ex-cats"></div>
      </div>
    </div>
  </div>`;

  const tableBox = el.querySelector('#ex-table');
  const countBox = el.querySelector('#ex-count');
  const catsBox = el.querySelector('#ex-cats');

  function draw() {
    const shown = filter === 'all' ? rows : rows.filter((r) => r.cat === filter);
    const shownTotal = logTotal(shown);
    countBox.textContent = `Showing ${shown.length} of ${rows.length} expenses · ${money(shownTotal, true)}`;
    tableBox.innerHTML = `<table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${shown.map((r) => `<tr${r.fresh ? ' class="fresh"' : ''}>
          <td>${monthShort(r.date)}</td><td>${escapeHtml(r.desc)}</td>
          <td><span class="cat-tag">${categoryById(r.cat).name}</span></td>
          <td class="num">${money(r.amount, true)}</td></tr>`).join('')}
        <tr class="total"><td colspan="3">${filter === 'all' ? 'Month total' : categoryById(filter).name + ' total'}</td>
          <td class="num">${money(shownTotal, true)}</td></tr>
      </tbody></table>`;
    const totals = logCategoryTotals(rows);
    catsBox.innerHTML = `<table><tbody>
      ${CATEGORIES.map((c) => `<tr><td>${c.name}</td>
        <td class="num">${money(totals[c.id] || 0, true)}</td>
        <td class="num">${c.budget ? 'of ' + money(c.budget) : ''}</td></tr>`).join('')}
      <tr class="total"><td>Month total</td><td class="num" colspan="2">${money(logTotal(rows), true)}</td></tr>
      </tbody></table>`;
  }

  el.querySelector('#ex-filter').addEventListener('change', (ev) => {
    filter = ev.target.value;
    draw();
  });

  el.querySelector('#ex-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const desc = el.querySelector('#ex-desc').value.trim();
    const amount = Number(el.querySelector('#ex-amount').value);
    const cat = el.querySelector('#ex-cat').value;
    const date = el.querySelector('#ex-date').value || '2026-11-29';
    const msg = el.querySelector('#ex-msg');
    if (!desc || !(amount > 0)) {
      msg.textContent = 'Give the expense a name and an amount over $0.';
      return;
    }
    rows.unshift({ date, desc, cat, amount, fresh: true });
    filter = 'all';
    el.querySelector('#ex-filter').value = 'all';
    el.querySelector('#ex-desc').value = '';
    el.querySelector('#ex-amount').value = '';
    msg.textContent = `Added “${desc}” — ${money(amount, true)} to ${categoryById(cat).name}. Month total is now ${money(logTotal(rows), true)}.`;
    draw();
  });

  draw();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);
}
