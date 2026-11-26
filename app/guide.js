// guide.js — one job: the "how to run a household budget" guide page.
// The method behind this site's numbers, written to be used, not admired.

import { GUIDE_STEPS } from './data.js';

const LEAKS = [
  ['Subscriptions you forgot', 'Streaming, cloud storage, the gym — list them all, cancel one, save the receipt. This household pays $32.98 a month for streaming; two services it never opens were cut in October.'],
  ['The daily small spend', 'A $4 coffee is $1,460 a year. Nobody needs to quit coffee — but knowing the number turns a habit into a choice.'],
  ['Groceries without a list', 'The four weekly shops here total $684 against a $720 budget because every shop starts from a list and a full fridge check.'],
  ['Paying the minimum', 'A $2,350 card at 22.9% costs $469 of interest at $150 a month — and $50 more a month buys back 5 months and $132. See the debt tool.'],
];

export function renderGuide(el) {
  el.innerHTML = `
  <div class="page-head">
    <div class="kicker">Guide · How this household does it</div>
    <h1>Run your budget in 10 minutes a week</h1>
    <p>Everything on this site follows six habits. They are boring, they take
    minutes, and they are the whole difference between a household that wonders
    where the money went and one that knows.</p>
  </div>
  <div class="grid main">
    <div class="card">
      <h2>The six habits</h2>
      <ol class="steps">
        ${GUIDE_STEPS.map((s) => `<li><h3>${s.title}</h3><p>${s.body}</p></li>`).join('')}
      </ol>
    </div>
    <div>
      <div class="card">
        <h2>Where money quietly leaks</h2>
        <p class="sub">Four usual suspects — and what this household did about each.</p>
        <ul class="tips-list">
          ${LEAKS.map(([title, body]) => `<li><b>${title}.</b> ${body}</li>`).join('')}
        </ul>
      </div>
      <div class="card" style="margin-top:16px">
        <h2>Start tonight</h2>
        <p class="sub">Three things, in order.</p>
        <ol class="tips-list" style="list-style:decimal">
          <li><b>Write down last month's pay and spending</b> — the planner will split it for you.</li>
          <li><b>Open the expense log</b> and add today's spending before bed.</li>
          <li><b>Pick one goal</b> and give it a monthly amount, even a small one. A moving goal beats a perfect plan.</li>
        </ol>
        <div class="callout green"><b>No account, no tracking.</b> This site keeps
        nothing — your numbers live in your browser while you use it, and the
        example month is here to learn from, not to sign up for.</div>
      </div>
    </div>
  </div>`;
}
