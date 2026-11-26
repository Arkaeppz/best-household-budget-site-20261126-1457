// format.js — one job: turn numbers into the strings the site shows.
// Every money figure on the site passes through here so $1,650 always reads
// the same way, in a table, a chart label or a calculator result.

export function money(n, cents = false) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return '$' + v.toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

export function signedMoney(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return (v < 0 ? '−$' : '+$') + Math.abs(v).toLocaleString('en-US');
}

export function pct(n, digits = 1) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return (v * 100).toFixed(digits) + '%';
}

export function monthYear(year, monthIndex) {
  const names = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return names[monthIndex] + ' ' + year;
}

export function monthShort(dateStr) {
  // '2026-11-01' -> 'Nov 1'
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = String(dateStr).split('-');
  return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
}

export function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}
