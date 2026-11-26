// charts.js — one job: draw the site's SVG charts from plain numbers.
// No library, no canvas: small inline SVG the browser renders offline, and
// the same helpers draw the dashboard bars, the trend chart and the planner
// donut so every chart on the site agrees.

import { money } from './format.js';

// Horizontal budget-vs-actual bars, one row per category.
// rows: [{label, budget, actual, over}] — over flags the red treatment.
export function budgetBars(rows, maxValue) {
  const max = maxValue || Math.max(...rows.map((r) => Math.max(r.budget, r.actual)));
  return rows.map((r) => {
    const bW = (r.budget / max) * 100;
    const aW = (r.actual / max) * 100;
    const over = r.actual > r.budget;
    return `<div class="bar-row${over ? ' over' : ''}">
      <div class="bar-label"><span class="bar-name">${r.label}</span>
        <span class="bar-nums"><b>${money(r.actual)}</b> <i>of ${money(r.budget)}</i></span></div>
      <div class="bar-track"><div class="bar-budget" style="width:${bW.toFixed(1)}%"></div>
        <div class="bar-actual${over ? ' over' : ''}" style="width:${aW.toFixed(1)}%"></div></div>
      <div class="bar-diff">${over ? '+' + money(r.actual - r.budget) + ' over' : money(r.budget - r.actual) + ' left'}</div>
    </div>`;
  }).join('');
}

// Donut: three slices (needs / wants / savings) with a centre label.
export function splitDonut(parts, centreTop, centreBottom) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 70, cx = 90, cy = 90, circ = 2 * Math.PI * r;
  let offset = 0;
  const slices = parts.map((p) => {
    const frac = p.value / total;
    const dash = (frac * circ).toFixed(1);
    const gap = (circ - frac * circ).toFixed(1);
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="26"
      stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${(-offset * circ).toFixed(1)}"
      transform="rotate(-90 ${cx} ${cy})"/>`;
    offset += frac;
    return el;
  }).join('');
  const legend = parts.map((p) =>
    `<li><span class="dot" style="background:${p.color}"></span>${p.label}
     <b>${money(p.value)}</b> <i>${Math.round((p.value / total) * 100)}%</i></li>`).join('');
  return `<div class="donut-wrap">
    <svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Income split donut">${slices}
      <text x="90" y="84" class="donut-centre-top">${centreTop}</text>
      <text x="90" y="106" class="donut-centre-bottom">${centreBottom}</text>
    </svg>
    <ul class="donut-legend">${legend}</ul>
  </div>`;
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
