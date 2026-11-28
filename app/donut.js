// donut.js — one job: the income-split donut. It lives apart from
// charts.js so the dashboard's first load (which pulls charts.js for the
// budget bars and trend) does not carry the planner's donut with it; the
// planner imports this module on demand like every other tool page.

import { money } from './format.js';

// Donut: slices (needs / wants / savings) with a centre label.
// parts: [{label, value, color}] — values are dollars, shares are derived.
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
