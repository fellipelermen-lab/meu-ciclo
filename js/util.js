export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pad = n => String(n).padStart(2, '0');

export function dataLocal(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parse(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
export function somaDias(iso, n) { const x = parse(iso); x.setDate(x.getDate() + n); return dataLocal(x); }
export function diffDias(a, b) {
  const u = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((u(b) - u(a)) / 864e5);
}
export function inicioSemana(iso) { const x = parse(iso); const dow = (x.getDay() + 6) % 7; return somaDias(iso, -dow); }

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export function fmtData(iso, comDia = true) {
  const x = parse(iso);
  const base = `${pad(x.getDate())}/${pad(x.getMonth() + 1)}`;
  return comDia ? `${DIAS[x.getDay()]}, ${base}` : base;
}
export function fmtDataLonga(iso) {
  const hoje = dataLocal(); const d = diffDias(hoje, iso);
  if (d === 0) return 'Hoje';
  if (d === -1) return 'Ontem';
  if (d === 1) return 'Amanhã';
  return fmtData(iso);
}

export function fmtHM(seg) {
  const m = Math.round((seg || 0) / 60); const h = Math.floor(m / 60); const mm = m % 60;
  if (!h) return `${mm}min`;
  return mm ? `${h}h${pad(mm)}` : `${h}h`;
}
export function fmtRelogio(seg) {
  const h = Math.floor(seg / 3600); const m = Math.floor((seg % 3600) / 60); const s = seg % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export const soma = (arr, f) => arr.reduce((t, x) => t + (Number(f(x)) || 0), 0);
export const msData = v => new Date(v).getTime();
