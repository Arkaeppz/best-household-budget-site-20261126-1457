// charts.js — one job: draw the dashboard's SVG charts from plain
// numbers. No library, no canvas: small inline SVG the browser renders
// offline. The planner's donut lives in donut.js, so this module — part
// of the first load — carries only what the dashboard draws.

import { money } from './format.js';

// Horizontal budget-vs-actual bars, one row per category. The over/left
// figure rides in the label row, so all nine categories fit the dashboard
// cover without a third line per row.
// rows: [{label, budget, actual, over}] — over flags the red treatment.
export function budgetBars(rows, maxValue) {
  const max = maxValue || Math.max(...rows.map((r) => Math.max(r.budget, r.actual)));
  return rows.map((r) => {
    const bW = (r.budget / max) * 100;
    const aW = (r.actual / max) * 100;
    const over = r.actual > r.budget;
    return `<div class="bar-row${over ? ' over' : ''}">
      <div class="bar-label"><span class="bar-name">${r.label}</span>
        <span class="bar-nums"><span class="bar-diff">${over ? '+' + money(r.actual - r.budget) + ' over' : money(r.budget - r.actual) + ' left'}</span><b>${money(r.actual)}</b> <i>of ${money(r.budget)}</i></span></div>
      <div class="bar-track"><div class="bar-budget" style="width:${bW.toFixed(1)}%"></div>
        <div class="bar-actual${over ? ' over' : ''}" style="width:${aW.toFixed(1)}%"></div></div>
    </div>`;
  }).join('');
}

// Monthly spending trend: bars with a dashed budget line.
export function trendChart(points, budgetLine) {
  const max = Math.max(...points.map((p) => p.spent), budgetLine) * 1.08;
  const w = 560, h = 190, pad = 8, base = h - 28;
  const bw = (w - pad * 2) / points.length;
  const lineY = base - (budgetLine / max) * (base - 30);
  const bars = points.map((p, i) => {
    const bh = (p.spent / max) * (base - 30);
    const x = pad + i * bw + bw * 0.18;
    const isLast = i === points.length - 1;
    return `<rect x="${x.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}"
      height="${bh.toFixed(1)}" rx="3" class="trend-bar${isLast ? ' current' : ''}"/>
      <text x="${(x + bw * 0.32).toFixed(1)}" y="${(base + 16).toFixed(1)}" class="trend-month">${p.month}</text>
      <text x="${(x + bw * 0.32).toFixed(1)}" y="${(base - bh - 6).toFixed(1)}" class="trend-value">${money(p.spent)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="trend" role="img" aria-label="Monthly spending trend">
    <line x1="${pad}" y1="${lineY.toFixed(1)}" x2="${w - pad}" y2="${lineY.toFixed(1)}" class="trend-budget-line"/>
    <text x="${w - pad}" y="${(lineY - 5).toFixed(1)}" class="trend-budget-label">budget ${money(budgetLine)}</text>
    ${bars}
  </svg>`;
}
