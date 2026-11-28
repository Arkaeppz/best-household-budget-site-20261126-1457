# HomeLedger — Household money HQ

An entry for make.fun's **Make the best household budget site** bounty
(`best-household-budget-site-20261126-1457`).

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Arkaeppz/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Arkaeppz/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

![HomeLedger dashboard](screenshots/1-dashboard.jpg)

**HomeLedger** is a household budget site built around one worked-example
month — the Alvarez household's November 2026 — so every page opens with
real figures in place, not an empty shell:

- **Dashboard** — a safe-to-spend headline for December ($1,044, with the
  workings shown: pay minus the bills due, the rest of the month's needs,
  debt minimums and savings already promised) and three next steps computed
  from the month (ring-fence December's bills, move the savings on payday,
  send dining's overspend to the credit card), then income $5,850, spent
  $4,223, saved $1,627 (27.8% savings rate), budget vs actual bars for nine
  categories, a six-month spending trend, savings goals, a debt snapshot
  and December's upcoming bills.
- **50/30/20 planner** — linked sliders that always sum to 100%, a live
  dollar split and donut, presets, and a plan-vs-actual comparison against
  the real November split (needs run 61% — rent is heavy).
- **Expense log** — all 29 November expenses ($4,223, matching the dashboard
  to the dollar), filterable by category, with a working add-expense form
  that updates the totals live.
- **Savings goals** — emergency fund, family holiday and a new fridge, with
  progress bars and a calculator that turns any target into a finish date.
- **Debt payoff** — avalanche order, a live payoff calculator (months,
  interest, debt-free date, what $50 extra a month buys) for the 22.9% credit
  card and the 6.9% car loan.
- **What-if simulator** — sliders trim dining, groceries and fun by a
  percent (plus an extra monthly saving); the freed money, the new savings
  rate and a chosen goal's finish date all recompute live.
- **Guide** — six habits for running a household budget in ten minutes a week.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library (`vendor/makefun-frontend.ts`, the kit's copy, unchanged).
- `app/` — the site itself, plain static files, fully offline. No framework,
  no fetched fonts, no network at all. One job per file: `data.js` holds the
  example month, `finance.js` the payoff/goal maths every tool shares,
  `charts.js` the SVG charts, `format.js` the money formatting, `main.js`
  the router and dashboard, `nextsteps.js` the dashboard hero's
  safe-to-spend and next-steps maths, and `planner.js`, `expenses.js`,
  `goals.js`, `debt.js`, `whatif.js`, `guide.js` one tool each (loaded on demand, so the
  first load stays small — the planner's donut even has its own module,
  `donut.js`, so the dashboard never downloads it).
- `screenshots/` — the four judged stills: dashboard, what-if simulator,
  expense log, and the debt tool on a phone.
- `serve.ts` — a tiny local server for running the site during development.

## Running it

```sh
node serve.ts          # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # the hand-in
```

Licence: MIT (see `LICENSE`).
