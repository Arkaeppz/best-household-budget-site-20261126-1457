// debt.js — one job: the debt-payoff calculator page.
// Avalanche order (highest APR first), a live payoff plan for any balance /
// APR / payment, and the price of paying only the minimum — plus the $50
// extra-payment comparison that makes the case for paying more.

import { DEBTS } from './data.js';
import { money } from './format.js';
import { payoff, payoffMonthLabel } from './finance.js';

export function renderDebt(el) {
  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">Tool · Debt payoff</div>
    <h1>Kill the expensive debt first</h1>
    <p>Two debts, one rule: every spare dollar goes to the highest interest rate
    first. Type any numbers below — the payoff date, the interest bill and the
    value of $50 extra a month all update live.</p>
  </div>
  <div class="grid main">
    <div class="card">
      <h2>Payoff calculator</h2>
      <p class="sub">Pre-filled with the household's credit card.</p>
      <div class="field">
        <label for="de-debt">Start from a debt</label>
        <select id="de-debt">
          ${DEBTS.map((d) => `<option value="${d.id}">${d.name} — ${money(d.balance)} at ${d.apr}%</option>`).join('')}
          <option value="custom">Custom debt…</option>
        </select>
      </div>
      <div class="field">
        <label for="de-balance">Balance owed ($)</label>
        <input id="de-balance" type="number" min="0" step="10" value="${DEBTS[0].balance}">
      </div>
      <div class="field">
        <label for="de-apr">Interest rate (APR %)</label>
        <input id="de-apr" type="number" min="0" step="0.1" value="${DEBTS[0].apr}">
      </div>
      <div class="field">
        <label for="de-payment">Monthly payment ($)</label>
        <input id="de-payment" type="number" min="0" step="5" value="${DEBTS[0].payment}">
      </div>
      <div id="de-result"></div>
    </div>
    <div>
      <div class="card">
        <h2>This household's debts</h2>
        <p class="sub">Avalanche order — the card is the fire to put out.</p>
        <div id="de-list"></div>
      </div>
      <div class="card" style="margin-top:16px">
        <h2>Why the card first?</h2>
        <p class="sub">Same $150 a month, two very different prices.</p>
        <div id="de-why"></div>
      </div>
    </div>
  </div>`;

  const listBox = el.querySelector('#de-list');
  listBox.innerHTML = DEBTS.map((d, i) => {
    const plan = payoff(d.balance, d.apr, d.payment);
    return `<div class="goal">
      <div class="goal-top"><b>${i + 1}. ${d.name}</b><span>${d.apr}% APR</span></div>
      <div class="goal-meta" style="margin-top:4px">${d.note}<br>
        Balance <b>${money(d.balance)}</b> · paying <b>${money(d.payment)}/mo</b> ·
        debt-free in <b>${plan ? plan.months + ' months (' + payoffMonthLabel(plan.months) + ')' : '—'}</b> ·
        interest <b>${plan ? money(Math.round(plan.interest)) : '—'}</b></div>
    </div>`;
  }).join('');

  const cardPlan = payoff(DEBTS[0].balance, DEBTS[0].apr, DEBTS[0].payment);
  const carPlan = payoff(DEBTS[1].balance, DEBTS[1].apr, DEBTS[1].payment);
  el.querySelector('#de-why').innerHTML = `<table><tbody>
    <tr><td>Credit card — ${money(DEBTS[0].balance)} at ${DEBTS[0].apr}%</td>
      <td class="num">${cardPlan ? money(Math.round(cardPlan.interest)) + ' interest' : '—'}</td></tr>
    <tr><td>Car loan — ${money(DEBTS[1].balance)} at ${DEBTS[1].apr}%</td>
      <td class="num">${carPlan ? money(Math.round(carPlan.interest)) + ' interest' : '—'}</td></tr>
    <tr><td colspan="2" style="color:var(--ink-soft)">The card charges ${DEBTS[0].apr}% a year
      against the car's ${DEBTS[1].apr}% — every dollar sitting on the card costs about
      ${(DEBTS[0].apr / DEBTS[1].apr).toFixed(1)}× as much interest as a dollar on the car loan.
      That is why the avalanche pays the card first, even though the car loan is bigger.</td></tr>
  </tbody></table>`;

  const balanceInput = el.querySelector('#de-balance');
  const aprInput = el.querySelector('#de-apr');
  const paymentInput = el.querySelector('#de-payment');
  const debtSelect = el.querySelector('#de-debt');
  const resultBox = el.querySelector('#de-result');

  function draw() {
    const balance = Number(balanceInput.value) || 0;
    const apr = Number(aprInput.value) || 0;
    const payment = Number(paymentInput.value) || 0;
    const plan = payoff(balance, apr, payment);
    if (!plan) {
      resultBox.innerHTML = `<div class="result-box"><h3>That payment never clears it</h3>
        <p>At ${apr}% a year, ${money(balance)} racks up
        <b>${money(balance * (apr / 100 / 12), true)} of interest a month</b> — a
        ${money(payment)} payment does not even cover that. Raise the payment above
        <b>${money(Math.ceil(balance * (apr / 100 / 12)) + 1)}</b> to make progress.</p></div>`;
      return;
    }
    const faster = payoff(balance, apr, payment + 50);
    const monthsSaved = faster ? plan.months - faster.months : 0;
    const interestSaved = faster ? Math.round(plan.interest - faster.interest) : 0;
    resultBox.innerHTML = `<div class="result-box">
      <h3>Debt-free in ${plan.months} months — ${payoffMonthLabel(plan.months)}</h3>
      <p class="big">${money(Math.round(plan.interest))} of interest · ${money(Math.round(plan.totalPaid))} paid in total</p>
      <p>Monthly interest right now: <b>${money(balance * (apr / 100 / 12), true)}</b>.
      The last payment is smaller: <b>${money(plan.lastPayment, true)}</b>.</p>
      ${faster && monthsSaved > 0 ? `<p><b>Pay $50 more a month</b> (${money(payment + 50)}) and you finish
        <b>${monthsSaved} months sooner (${payoffMonthLabel(faster.months)})</b> and save
        <b>${money(interestSaved)} of interest</b>.</p>` : ''}
    </div>`;
  }

  debtSelect.addEventListener('change', () => {
    const d = DEBTS.find((x) => x.id === debtSelect.value);
    if (!d) return;
    balanceInput.value = d.balance;
    aprInput.value = d.apr;
    paymentInput.value = d.payment;
    draw();
  });
  [balanceInput, aprInput, paymentInput].forEach((input) =>
    input.addEventListener('input', draw));

  draw();
}
