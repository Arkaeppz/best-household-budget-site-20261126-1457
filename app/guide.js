// guide.js — one job: the "how to run a household budget" guide page.
// The method behind this site's numbers, written to be used, not admired.

const GUIDE_STEPS = [
  {
    title: '1 · Pay yourself first',
    body: 'On payday, move savings out before anything else. This household moves $1,580 to savings the day the salaries land — what is left is what gets spent, not the other way round.',
  },
  {
    title: '2 · Give every dollar a job',
    body: 'Nine categories, each with its own budget. Housing is fixed; groceries, utilities and transport flex a little; fun money is budgeted too, so nobody has to feel guilty about the cinema.',
  },
  {
    title: '3 · Log it the same day',
    body: 'A 10-second note per spend beats a Sunday archaeology dig through bank statements. The log on this site is the whole month in one place — 29 entries, $4,223, every dollar accounted for.',
  },
  {
    title: '4 · Compare, don’t guess',
    body: 'At month’s end, budget vs actual per category. November: utilities ran $32 over (cold snap), dining $48 over (two birthdays) — and groceries came in $36 under. Adjust December, don’t scold November.',
  },
  {
    title: '5 · Attack the expensive debt first',
    body: 'The credit card charges 22.9% a year; the car loan 6.9%. Every spare dollar goes to the card first — $50 extra a month clears it 5 months sooner and saves $132 of interest.',
  },
  {
    title: '6 · Keep the 50/30/20 guide in sight',
    body: 'Roughly 50% needs, 30% wants, 20% savings. This household runs 61% needs — rent is heavy — so the savings rate is protected by keeping wants lean at 7.5% instead of 30%. The guide bends; the savings don’t.',
  },
];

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
