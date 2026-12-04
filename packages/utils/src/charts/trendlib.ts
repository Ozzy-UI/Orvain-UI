import { MINUS, fmtTrim } from './kit';
import type { ChartMarkFill, ChartTipRow, ChartTone } from './scene';

/* ---------- helpers ---------- */
export const trim = fmtTrim;
export const r2 = (v: number) => Math.round(v * 100) / 100;
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d));
export const addD = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const parse = (s: string) => new Date(`${s}T00:00:00Z`);
export const fD = (d: Date) => `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
export const fDW = (d: Date) => `${DOW[d.getUTCDay()]} ${fD(d)}`;
export const fM = (d: Date) => `${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
export const fMs = (d: Date) => MON[d.getUTCMonth()] + (d.getUTCMonth() === 0 ? ` ’${String(d.getUTCFullYear()).slice(2)}` : '');
export const pad = (n: number) => String(n).padStart(2, '0');
export const lin = (d0: number, d1: number, a: number, b: number) => {
  const f = (v: number) => a + ((v - d0) / (d1 - d0 || 1)) * (b - a);
  f.inv = (p: number) => d0 + ((p - a) / (b - a || 1)) * (d1 - d0);
  return f;
};
export const tcount = (ph: number) => Math.max(3, Math.min(5, Math.floor(ph / 58)));
/** 12k, $1.2M. */
export function ab(v: number, pre = ''): string {
  const a = Math.abs(v);
  let s: string;
  if (a >= 1e6) s = `${trim((a / 1e6).toFixed(1))}M`;
  else if (a >= 1e3) s = `${trim((a / 1e3).toFixed(a >= 1e5 ? 0 : 1))}k`;
  else s = trim(a.toFixed(a < 10 && a % 1 ? 1 : 0));
  return (v < 0 ? MINUS : '') + pre + s;
}
export const money = (k: number) => (k >= 1000 ? `$${(k / 1000).toFixed(2)}M` : `$${Math.round(k)}k`);

export function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const gauss = (r: () => number) => (r() + r() + r() + r() - 2) * 1.22;

export type P = [number, number];
/** Monotone cubic segments through the points. */
export function segs(p: P[]): number[][] {
  const n = p.length;
  const dx: number[] = [];
  const m: number[] = [];
  const t: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = p[i + 1]![0] - p[i]![0];
    m[i] = (p[i + 1]![1] - p[i]![1]) / (dx[i] || 1e-9);
  }
  t[0] = m[0] ?? 0;
  t[n - 1] = m[n - 2] ?? 0;
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1]! * m[i]! <= 0 ? 0 : (3 * (dx[i - 1]! + dx[i]!)) / ((2 * dx[i]! + dx[i - 1]!) / m[i - 1]! + (dx[i]! + 2 * dx[i - 1]!) / m[i]!);
  const c: number[][] = [];
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i]! / 3;
    c.push([p[i]![0] + h, p[i]![1] + t[i]! * h, p[i + 1]![0] - h, p[i + 1]![1] - t[i + 1]! * h, p[i + 1]![0], p[i + 1]![1]]);
  }
  return c;
}
export const curveD = (p: P[]) => `M${r2(p[0]![0])},${r2(p[0]![1])}${segs(p).map((s) => `C${s.map(r2).join(',')}`).join('')}`;
export function areaD(top: P[], bot: P[]): string {
  const cb = segs(bot);
  const n = bot.length;
  let d = `${curveD(top)}L${r2(bot[n - 1]![0])},${r2(bot[n - 1]![1])}`;
  for (let i = n - 2; i >= 0; i--) {
    const s = cb[i]!;
    d += `C${[s[2]!, s[3]!, s[0]!, s[1]!, bot[i]![0], bot[i]![1]].map(r2).join(',')}`;
  }
  return `${d}Z`;
}

/** Spread labels so they are at least `gap` apart inside [lo, hi]. */
export function spread(items: { j: number; y: number }[], gap: number, lo: number, hi: number) {
  items.sort((a, b) => a.y - b.y);
  for (let i = 1; i < items.length; i++) if (items[i]!.y - items[i - 1]!.y < gap) items[i]!.y = items[i - 1]!.y + gap;
  const over = items.length ? items[items.length - 1]!.y - hi : 0;
  if (over > 0) {
    items[items.length - 1]!.y -= over;
    for (let i = items.length - 2; i >= 0; i--) if (items[i + 1]!.y - items[i]!.y < gap) items[i]!.y = items[i + 1]!.y - gap;
  }
  if (items.length && items[0]!.y < lo) {
    const d = lo - items[0]!.y;
    items.forEach((it) => (it.y += d));
  }
  return items;
}

export const sw = (swatch: ChartTone | ChartMarkFill, label: string, value: string, active?: boolean): ChartTipRow => ({ swatch, label, value, active });


/** Round ticks in the approved steps (1, 2, 2.5, 5, 10 times a power of ten). */
export function niceApproved(lo: number, hi: number, n: number): { lo: number; hi: number; t: number[]; step: number } {
  const raw = (hi - lo) / Math.max(1, n);
  const p = 10 ** Math.floor(Math.log10(raw));
  const q = raw / p;
  const step = (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / step + 1e-9) * step;
  const b = Math.ceil(hi / step - 1e-9) * step;
  const t: number[] = [];
  for (let v = a; v <= b + step * 1e-6; v += step) t.push(+v.toFixed(8));
  return { lo: a, hi: b, t, step };
}
