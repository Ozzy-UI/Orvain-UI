import { MINUS, fmtInt, fmtTrim, measure } from './kit';
import { BADGE, DASH, DOT, HIT, RADIUS, INK_HATCH, INK_PLAIN, OPACITY, SERIES_DASH, STAGGER, STROKE, TEXT_SIZE, TICK_SIZE, stagger } from './constants';
import { heatStep } from '../chart/heat';
import { catLabel, disc, fitText, scaleEntry, segment, sweep, tickLabel } from './sceneLabels';
import { discBox, firstClear, fit, inside, lineBoxes, overlaps, textBox, type Box } from './labelFit';
import { bubbleDisc, bubbleLabels, pickBubble, type Bubble } from './bubbles';
import type { ChartSpec } from './spec';
import type { ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';

/* ---------- helpers ---------- */
const r2 = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sw = (swatch: ChartMarkFill, label: string, value: string, active?: boolean): ChartTipRow => ({ swatch, label, value, active });
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const NDASH = '–';

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r: () => number) {
  let u = 0;
  while (!u) u = r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function lin(d0: number, d1: number, a: number, b: number) {
  const f = (v: number) => a + ((v - d0) / (d1 - d0)) * (b - a);
  f.inv = (p: number) => d0 + ((p - a) / (b - a)) * (d1 - d0);
  return f;
}
function quant(sorted: number[], p: number) {
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return lerp(sorted[lo]!, sorted[hi]!, i - lo);
}
/** Most grid steps, bins or ticks a chart builds, whatever extent the data asks for. */
export const MAX_CHART_STEPS = 2000;
/** Most sample values read for a density or percentile, so the grid x values work stays bounded. */
export const MAX_CHART_VALUES = 20000;
/** A bin count from an extent: finite, at least 1, at most MAX_CHART_STEPS. */
const binCount = (max: number, bw: number) => {
  const n = Math.ceil(max / bw);
  return Number.isFinite(n) ? Math.min(MAX_CHART_STEPS, Math.max(1, n)) : 1;
};
function kde(all: number[], grid: number[], bw: number) {
  const vals = all.length > MAX_CHART_VALUES ? all.slice(0, MAX_CHART_VALUES) : all;
  const k = 1 / (vals.length * bw * Math.sqrt(2 * Math.PI));
  return grid.map((x) => {
    let s = 0;
    for (const v of vals) {
      const u = (x - v) / bw;
      s += Math.exp(-0.5 * u * u);
    }
    return s * k;
  });
}
function silver(all: number[]) {
  const s = all.slice(0, MAX_CHART_VALUES).sort((a, b) => a - b);
  const n = s.length;
  const mean = s.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  const iqr = quant(s, 0.75) - quant(s, 0.25);
  return 0.9 * Math.min(sd, iqr / 1.34) * n ** -0.2;
}
const sorted = (v: number[]) => v.slice().sort((a, b) => a - b);
/** 5k, 1.2k, 4.2M. */
function abbr(n: number, d = 1) {
  const a = Math.abs(n);
  const sg = n < 0 ? MINUS : '';
  const f = (x: number, u: string) => sg + fmtTrim(x.toFixed(x >= 10 ? 0 : d)) + u;
  if (a >= 1e6) return f(a / 1e6, 'M');
  if (a >= 1e3) return f(a / 1e3, 'k');
  return sg + fmtTrim(a.toFixed(d));
}
const stepOf = (span: number, n: number) => {
  let s = 10 ** Math.floor(Math.log10(span / n));
  const e = (n / span) * s;
  if (e <= 0.15) s *= 10;
  else if (e <= 0.35) s *= 5;
  else if (e <= 0.75) s *= 2;
  return s;
};
const niceMax = (max: number, n: number) => {
  const s = stepOf(max, n);
  return Math.ceil(max / s - 1e-9) * s;
};
/** Round ticks from 0 to `max` (about n of them). */
const zeroTicks = (max: number, n: number) => {
  const step = stepOf(max, n);
  const t: number[] = [];
  for (let v = 0; v <= max + step * 1e-6 && t.length < MAX_CHART_STEPS; v += step) t.push(+v.toFixed(10));
  return { lo: 0, hi: max, t, step };
};
const minus = (v: number) => (v < 0 ? MINUS : '') + Math.abs(v).toFixed(2);
const MON_S = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ====================================================================== */
/* Histogram                                                               */
/* ====================================================================== */
export interface HistogramData {
  caption: string;
  /** What is counted ("Orders"). */
  measure: string;
  /** Unit before a value ("$"). */
  prefix: string;
  /** The x-axis runs from 0 to this value. */
  max: number;
  /** Label under the median value ("Median order"). */
  medianLabel: string;
  values: number[];
}
function histogramDemo(): HistogramData {
  const r = rng(11);
  const a: number[] = [];
  while (a.length < 2400) {
    const v = Math.exp(Math.log(46) + 0.52 * gauss(r));
    if (v < 240) a.push(v);
  }
  return { caption: 'Order values in $10 bins', measure: 'Orders', prefix: '$', max: 240, medianLabel: 'Median order', values: a };
}
const histogram: ChartSpec<HistogramData> = {
  id: 'histogram',
  name: 'Histogram',
  use: 'Use it for the shape of one measure: where values cluster and how far the tail runs.',
  accent: 'blue',
  variants: [['10', '$10'], ['5', '$5'], ['20', '$20']],
  summary: 'Histogram of 2,400 order values from $0 to $240. Most orders fall between $30 and $60; median $46, with a long right tail.',
  height: (w) => Math.round(clamp(w * 0.56, 250, 320)),
  demo: histogramDemo(),
  table: (d) => ({
    caption: d.caption,
    columns: [`${d.measure} value`, d.measure],
    rows: Array.from({ length: binCount(d.max, 10) }, (_, i) => [`${d.prefix}${i * 10}${NDASH}${d.prefix}${i * 10 + 10}`, String(d.values.filter((v) => v >= i * 10 && v < i * 10 + 10).length)]),
  }),
  build(k, { data: d, variant, h }) {
    const bw = Number(variant) || 10;
    const n = binCount(d.max, bw);
    const counts = new Array<number>(n).fill(0);
    d.values.forEach((v) => {
      counts[Math.min(n - 1, Math.floor(v / bw))]!++;
    });
    const med = quant(sorted(d.values), 0.5);
    const medBin = Math.floor(med / bw);
    const ymax = niceMax(Math.max(...counts), 2);
    const f = k.vframe({ max: ymax, fmt: (v) => abbr(v), top: 46, bottom: 26, right: 8, ticks: zeroTicks(ymax, 2) });
    const x = lin(0, d.max, f.x0, f.x1);
    const xs: { x: number; s: string }[] = [];
    for (let v = 0; v <= d.max && xs.length < MAX_CHART_STEPS; v += 40) xs.push({ x: x(v), s: `${d.prefix}${v}` });
    k.xLabels(xs, h - 8, k.W);
    const slot = x(bw) - x(0);
    const bwid = Math.max(2, slot - (slot > 8 ? 3 : 1));
    counts.forEach((ct, i) => {
      const x0 = x(i * bw);
      const cx = x0 + slot / 2;
      const on = i === medBin;
      const m = k.mark('bin', {
        title: `${d.prefix}${i * bw}${NDASH}${d.prefix}${(i + 1) * bw}${on ? ' (median bin)' : ''}`,
        rows: [sw(on ? 'acc' : 't3', d.measure, fmtInt(ct)), row('Share', `${fmtTrim(((ct / d.values.length) * 100).toFixed(1))}%`)],
      }, [x0, f.top, slot, f.yb - f.top]);
      const children: ChartNode[] = [];
      k.ticks(children, cx - bwid / 2, f.y(ct), cx + bwid / 2, f.yb, on ? 'acc' : 't3', { tw: 2, gap: 2 });
      m.nodes.push({ t: 'g', grow: 'y', dl: stagger(i, { step: 'tight', max: STAGGER.late }), children });
    });
    k.callout(x(medBin * bw) + slot / 2, 14, f.y(counts[medBin]!) - 1, `${d.prefix}${Math.round(med)}`, d.medianLabel, { half: bwid / 2 });
    k.start = medBin;
  },
};

/* ====================================================================== */
/* Box plot                                                                */
/* ====================================================================== */
export interface BoxplotData {
  caption: string;
  unit: string;
  /** What each value is ("Requests"). */
  count: string;
  groups: { name: string; values: number[] }[];
}
function boxStats(values: number[]) {
  const v = sorted(values);
  const q1 = quant(v, 0.25);
  const q2 = quant(v, 0.5);
  const q3 = quant(v, 0.75);
  const iqr = q3 - q1;
  const lo = v.find((x) => x >= q1 - 1.5 * iqr)!;
  const hi = [...v].reverse().find((x) => x <= q3 + 1.5 * iqr)!;
  return { v, q1, q2, q3, lo, hi, out: v.filter((x) => x < lo || x > hi) };
}
const boxplot: ChartSpec<BoxplotData> = {
  id: 'boxplot',
  name: 'Box plot',
  use: 'Use it to compare medians, spread and outliers across a handful of groups.',
  accent: 'blue',
  summary: 'Box plot of API response time by region. US East is fastest with a median near 92 ms; Latin America is slowest near 206 ms and has the widest spread.',
  height: (w) => Math.round(clamp(w * 0.56, 240, 320)),
  demo: {
    caption: 'API response time by region, in milliseconds',
    unit: 'ms',
    count: 'Requests',
    groups: ([['US East', 92, 0.34], ['US West', 108, 0.36], ['Europe', 124, 0.33], ['APAC', 178, 0.42], ['LatAm', 206, 0.4]] as const).map(([name, med, sg], k) => {
      const r = rng(30 + k);
      const values: number[] = [];
      for (let i = 0; i < 300; i++) values.push(Math.exp(Math.log(med) + sg * gauss(r)));
      return { name, values: sorted(values) };
    }),
  },
  table: (d) => ({
    caption: d.caption,
    columns: ['Group', 'Lower whisker', 'Q1', 'Median', 'Q3', 'Upper whisker', 'Outliers'],
    rows: d.groups.map((g) => {
      const s = boxStats(g.values);
      return [g.name, ...[s.lo, s.q1, s.q2, s.q3, s.hi].map((v) => String(Math.round(v))), String(s.out.length)];
    }),
  }),
  build(k, { data: d, h, w }) {
    const stats = d.groups.map((g) => boxStats(g.values));
    const max = niceMax(Math.max(...stats.map((s) => s.v[s.v.length - 1]!)), 3);
    const t = zeroTicks(max, 3);
    const f = k.vframe({ max, fmt: (v) => `${v}${v === t.hi ? ` ${d.unit}` : ''}`, top: 12, bottom: 26, right: 8, ticks: t });
    const band = (f.x1 - f.x0) / d.groups.length;
    const bw = Math.min(46, band * 0.46);
    const worst = stats.reduce((a, s, i) => (s.q2 > stats[a]!.q2 ? i : a), 0);
    const box = k.piece.texture('tick', 't2', INK_PLAIN);
    stats.forEach((s, i) => {
      const g = d.groups[i]!;
      const cx = f.x0 + band * (i + 0.5);
      const nameW = band - 8;
      const nm = fit(g.name, nameW, 12, i === worst ? 600 : 400);
      const ins = inside(cx, measure(nm, 12, i === worst ? 600 : 400), 0, w);
      tickLabel(k, k.bg, ins.x, h - 8, nm, { full: g.name, anchor: ins.anchor, strong: i === worst });
      const m = k.mark('box', {
        title: g.name,
        rows: [
          sw('acc', 'Median', `${Math.round(s.q2)} ${d.unit}`),
          sw('t2', 'Middle 50%', `${Math.round(s.q1)}${NDASH}${Math.round(s.q3)} ${d.unit}`),
          row('Whiskers', `${Math.round(s.lo)}${NDASH}${Math.round(s.hi)} ${d.unit}`),
          sw('t3', 'Outliers', String(s.out.length)),
          row(d.count, fmtInt(s.v.length)),
        ],
      }, [cx - band / 2, f.top, band, f.yb - f.top]);
      const c: ChartNode[] = [];
      const ln = (x1: number, x2: number, y1: number, y2: number) => segment(k, c, x1, y1, x2, y2, 't3', 'mark');
      ln(cx, cx, f.y(s.hi), f.y(s.q3));
      ln(cx, cx, f.y(s.q1), f.y(s.lo));
      ln(cx - bw * 0.2, cx + bw * 0.2, f.y(s.hi), f.y(s.hi));
      ln(cx - bw * 0.2, cx + bw * 0.2, f.y(s.lo), f.y(s.lo));
      k.piece.bar(c, cx - bw / 2, f.y(s.q3), cx + bw / 2, f.y(s.q1), { tone: 't2', fill: box }).outline = 't2';
      k.piece.bar(c, cx - bw / 2 - 3, f.y(s.q2) - 1.5, cx + bw / 2 + 3, f.y(s.q2) + 1.5, { tone: 'acc', radius: 'xs' });
      s.out.forEach((v) => k.piece.point(c, cx, f.y(v), { tone: 't3', size: 'sm' }));
      m.nodes.push({ t: 'g', grow: 'y', dl: stagger(i, { step: 'wide' }), children: c });
      if (i === worst) {
        const lab: ChartNode[] = [];
        // The label stands left of the box; when the neighbour's box and whisker are in the way (a phone), it keeps the number alone.
        const room = band - bw - 10;
        const full = `${Math.round(s.q2)} ${d.unit}`;
        const txt = measure(full, 14, 600) <= room ? full : String(Math.round(s.q2));
        k.piece.valueLabel(lab, cx - bw / 2 - 6, f.y(s.q3) - 6, txt, { anchor: 'end', size: 'label', halo: true });
        k.fg.push({ t: 'g', children: lab, fade: true, dl: STAGGER.late });
      }
    });
    k.start = worst;
  },
};

/* ====================================================================== */
/* Violin                                                                  */
/* ====================================================================== */
export interface ViolinData {
  caption: string;
  unit: string;
  /** The value axis runs from 0 to this value. */
  max: number;
  ticks: number[];
  count: string;
  groups: { name: string; values: number[] }[];
}
function violinDemo(): ViolinData {
  const r = rng(51);
  const mk = (f: () => number) => {
    const a: number[] = [];
    while (a.length < 420) {
      const x = f();
      if (x > 0.3 && x < 60) a.push(x);
    }
    return sorted(a);
  };
  return {
    caption: 'Session length by plan, in minutes',
    unit: 'min',
    max: 60,
    ticks: [0, 30, 60],
    count: 'Sessions',
    groups: [
      { name: 'Free', values: mk(() => Math.exp(Math.log(6) + 0.6 * gauss(r))) },
      { name: 'Pro', values: mk(() => (r() < 0.56 ? Math.exp(Math.log(9) + 0.32 * gauss(r)) : 24 + 5 * gauss(r))) },
      { name: 'Enterprise', values: mk(() => 29 + 9 * gauss(r)) },
    ],
  };
}
const violin: ChartSpec<ViolinData> = {
  id: 'violin',
  name: 'Violin',
  use: 'Use it when the shape matters: two peaks, a skew or a long tail the box would hide.',
  accent: 'purple',
  summary: 'Violin plot of session length by plan. Free sessions cluster around 6 minutes; Pro is bimodal with peaks near 9 and 24 minutes; Enterprise centres near 29 minutes with a wide spread.',
  height: (w) => Math.round(clamp(w * 0.56, 240, 320)),
  demo: violinDemo(),
  table: (d) => ({
    caption: d.caption,
    columns: ['Group', 'Q1', 'Median', 'Q3', '90th percentile', d.count],
    rows: d.groups.map((g) => [g.name, quant(g.values, 0.25).toFixed(1), quant(g.values, 0.5).toFixed(1), quant(g.values, 0.75).toFixed(1), quant(g.values, 0.9).toFixed(1), String(g.values.length)]),
  }),
  build(k, { data: d, h, w }) {
    const t = { lo: 0, hi: d.max, t: d.ticks, step: d.ticks[1]! - d.ticks[0]! };
    const f = k.vframe({ max: d.max, fmt: (v) => `${v}${v === d.max ? ` ${d.unit}` : ''}`, top: 12, bottom: 26, right: 8, ticks: t });
    const grid: number[] = [];
    for (let v = 0; v <= d.max && grid.length < MAX_CHART_STEPS; v += 0.5) grid.push(v);
    const dens = d.groups.map((g) => kde(g.values, grid, silver(g.values) * 1.05));
    const dmax = Math.max(...dens.flat());
    const band = (f.x1 - f.x0) / d.groups.length;
    const half = Math.min(band * 0.4, 70);
    const fillP = k.piece.texture('hatch', 't2', { angle: 90, ground: false, strength: 'full', look: 'tight' });
    d.groups.forEach((g, i) => {
      const cx = f.x0 + band * (i + 0.5);
      const dn = dens[i]!;
      const first = g.values[0]!;
      const last = g.values[g.values.length - 1]!;
      const pts = grid.map((v, j) => [(dn[j]! / dmax) * half, f.y(v)] as const).filter((_q, j) => dn[j]! / dmax > 0.004 || (grid[j]! >= first && grid[j]! <= last));
      const d0 = `M${pts.map((q) => `${r2(cx + q[0])},${r2(q[1])}`).join('L')}L${pts.slice().reverse().map((q) => `${r2(cx - q[0])},${r2(q[1])}`).join('L')}Z`;
      const nm = fit(g.name, band - 8);
      const ins = inside(cx, measure(nm), 0, w);
      tickLabel(k, k.bg, ins.x, h - 8, nm, { full: g.name, anchor: ins.anchor });
      const q1 = quant(g.values, 0.25);
      const q2 = quant(g.values, 0.5);
      const q3 = quant(g.values, 0.75);
      const m = k.mark('v', {
        title: g.name,
        rows: [sw('acc', 'Median', `${q2.toFixed(1)} ${d.unit}`), sw('ink', 'Middle 50%', `${q1.toFixed(1)}${NDASH}${q3.toFixed(1)} ${d.unit}`), row('90th percentile', `${quant(g.values, 0.9).toFixed(1)} ${d.unit}`), row(d.count, fmtInt(g.values.length))],
      }, [cx - band / 2, f.top, band, f.yb - f.top]);
      const c: ChartNode[] = [];
      c.push({ t: 'path', d: d0, fill: fillP });
      k.piece.seriesLine(c, d0, { tone: 't3', width: 'hair', draw: false });
      k.piece.bar(c, cx - 2, f.y(q3), cx + 2, f.y(q1), { tone: 'ink', radius: 'xs' });
      k.piece.point(c, cx, f.y(q2), { tone: 'acc', kind: 'ring', size: 'lg' });
      m.nodes.push({ t: 'g', grow: 's', dl: stagger(i, { step: 'wide' }), children: c });
      const lab: ChartNode[] = [];
      const txt = `${q2.toFixed(1)} ${d.unit}`;
      // The label stands just outside the body at the median (never on its hatch).
      const at = Math.max(0, grid.findIndex((v) => v >= q2));
      const edge = cx + (Math.max(...dn.slice(Math.max(0, at - 4), at + 5)) / dmax) * half + 8;
      const tw = measure(txt, 14, 600);
      // It stays in its own band (a narrow chart has no room beside a wide body): right, else left, else above the body's top.
      const bandEnd = i === d.groups.length - 1 ? w - 2 : cx + band / 2;
      const bandStart = i === 0 ? f.x0 : cx - band / 2;
      const right = edge + tw < bandEnd;
      const left = !right && 2 * cx - edge - tw > bandStart;
      if (right || left) {
        k.piece.valueLabel(lab, right ? edge : 2 * cx - edge, f.y(q2) + 4, txt, { anchor: right ? 'start' : 'end', size: 'label', halo: true });
      } else {
        const topY = Math.min(...pts.map((q) => q[1]));
        k.piece.valueLabel(lab, cx, Math.max(f.top + 10, topY - 6), txt, { anchor: 'middle', size: 'label', halo: true });
      }
      k.fg.push({ t: 'g', children: lab, fade: true, dl: STAGGER.late });
    });
    k.start = 0;
  },
};

/* ====================================================================== */
/* Beeswarm / strip                                                        */
/* ====================================================================== */
export interface BeeswarmData {
  caption: string;
  unit: string;
  /** Rating bands: up to `good` is good, up to `poor` needs work, above is poor. */
  good: number;
  poor: number;
  max: number;
  rows: { key: string; name: string; points: { label: string; value: number; jitter: number }[] }[];
}
const PAGES = ['/', '/pricing', '/features', '/blog', '/docs', '/signup', '/login', '/about', '/careers', '/contact', '/changelog', '/integrations', '/customers', '/security', '/status', '/partners', '/blog/q3-roadmap', '/blog/dark-mode', '/docs/api', '/docs/sdk', '/docs/webhooks', '/templates', '/compare', '/enterprise', '/startups', '/education', '/events', '/press', '/legal/terms', '/legal/privacy', '/help', '/academy', '/marketplace', '/download', '/demo', '/trial'];
function beeswarmDemo(): BeeswarmData {
  const dev = [['desktop', 'Desktop', 1.7, 0.3], ['tablet', 'Tablet', 2.3, 0.3], ['mobile', 'Mobile', 3.1, 0.32]] as const;
  return {
    caption: 'Largest contentful paint by page and device, in seconds',
    unit: 's',
    good: 2.5,
    poor: 4,
    max: 7,
    rows: dev.map(([key, name, mu, sg], k) => {
      const r = rng(70 + k);
      return { key, name, points: PAGES.map((label) => {
          const value = clamp(Math.exp(Math.log(mu) + sg * gauss(r)), 0.6, 6.8);
          return { label, value, jitter: r() };
        }) };
    }),
  };
}
const swarmLayout = (W: number, d: BeeswarmData) => {
  const m = { l: clamp(Math.max(52, ...d.rows.map((rw) => measure(rw.name, 12) + 10)), 62, W * 0.3), right: 10, t: 22, b: 26 };
  const rr = W < 480 ? 3 : 3.5;
  const D = rr * 2 + 1;
  const x = lin(0, d.max, m.l, W - m.right);
  const lay = d.rows.map((rw) => {
    const pts = rw.points.map((p) => ({ p, px: x(p.value), sy: 0 })).sort((a, b) => a.px - b.px);
    const placed: typeof pts = [];
    pts.forEach((q) => {
      const iv: [number, number][] = [];
      placed.forEach((pp) => {
        const dx = Math.abs(pp.px - q.px);
        if (dx < D) {
          const h = Math.sqrt(D * D - dx * dx);
          iv.push([pp.sy - h, pp.sy + h]);
        }
      });
      const cand = [0];
      iv.forEach(([a, b]) => cand.push(a, b));
      cand.sort((a, b) => Math.abs(a) - Math.abs(b));
      q.sy = cand.find((cy) => iv.every(([a, b]) => cy <= a + 1e-6 || cy >= b - 1e-6)) ?? 0;
      placed.push(q);
    });
    return pts;
  });
  const ext = Math.max(...lay.flat().map((q) => Math.abs(q.sy)));
  const band = Math.max(64, ext * 2 + D + 14);
  return { m, rr, D, x, lay, band, H: Math.round(m.t + band * d.rows.length + m.b) };
};
const beeswarm: ChartSpec<BeeswarmData> = {
  id: 'beeswarm',
  name: 'Beeswarm / strip plot',
  use: 'Use it to show every single value, so clusters and stragglers stay visible.',
  accent: 'red',
  variants: [['swarm', 'Beeswarm'], ['strip', 'Strip']],
  summary: 'Beeswarm of largest contentful paint for 36 pages on desktop, tablet and mobile. Desktop pages mostly load under 2.5 seconds; mobile pages cluster around 3 seconds, several above 4.',
  height: (w, d) => swarmLayout(w, d).H,
  demo: beeswarmDemo(),
  legend: (_v, d) => [
    ...d.rows.map((rw) => ({ key: rw.key, label: rw.name, tone: 't3' as ChartTone })),
    { label: `Good, up to ${d.good} ${d.unit}`, tone: 't3' as ChartTone },
    { label: 'Needs work', tone: 'ink' as ChartTone },
    { label: `Poor, over ${d.poor} ${d.unit}`, tone: 'acc' as ChartTone },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Page', ...d.rows.map((r) => r.name)], rows: PAGES.map((p, i) => [p, ...d.rows.map((r) => r.points[i]!.value.toFixed(2))]) }),
  build(k, { data: d, variant, h, w }) {
    const { m, rr, x, lay, band } = swarmLayout(w, d);
    k.piece.band(k.bg, x(d.poor), m.t - 4, w - m.right, h - m.b, { tone: 'acc', texture: 'hatch', ink: { strength: 'wash', ground: false, look: 'fine' }, radius: 'tag' });
    for (let v = 0, c = 0; v <= d.max && c++ < MAX_CHART_STEPS; v++) tickLabel(k, k.bg, x(v), h - 8, `${v}${v === d.max ? ` ${d.unit}` : ''}`, { anchor: 'middle' });
    ([[d.good, '← Good', 'end', -5], [d.poor, 'Poor →', 'start', 5]] as const).forEach(([v, t, an, dx]) => {
      const px = Math.round(x(v)) + 0.5;
      k.piece.rule(k.bg, { kind: 'drop', x1: px, y1: m.t - 4, x2: px, y2: h - m.b });
      tickLabel(k, k.bg, px + dx, m.t - 8, t, { anchor: an });
    });
    k.piece.rule(k.bg, { kind: 'base', x1: m.l, y1: h - m.b + 0.5, x2: w - m.right, y2: h - m.b + 0.5 });
    const tone = (v: number): ChartTone => (v <= d.good ? 't3' : v <= d.poor ? 'ink' : 'acc');
    let slow: { v: number; px: number; cy: number; key: string } | null = null;
    const pos: { x: number; y: number; r: number; key: string }[] = [];
    lay.forEach((pts, ri) => {
      const rw = d.rows[ri]!;
      const cy0 = m.t + band * (ri + 0.5);
      if (ri) k.piece.rule(k.bg, { kind: 'grid', x1: m.l, y1: Math.round(m.t + band * ri) + 0.5, x2: w - m.right, y2: Math.round(m.t + band * ri) + 0.5 });
      catLabel(k, k.bg, 0, cy0 + 4, fit(rw.name, m.l - 10), { full: rw.name });
      pts.forEach((q) => {
        const cy = variant === 'swarm' ? cy0 + q.sy : cy0 + (q.p.jitter - 0.5) * Math.min(band - 2 * (rr * 2 + 1), 44);
        const v = q.p.value;
        const rating = v <= d.good ? 'Good' : v <= d.poor ? 'Needs work' : 'Poor';
        const mk = k.mark(rw.key, { title: q.p.label, rows: [sw(tone(v), rw.name, `${v.toFixed(2)} ${d.unit}`), row('Rating', rating)] });
        k.piece.point(mk.nodes, q.px, cy, { tone: tone(v), kind: 'ring', size: rr < 3.5 ? 'md' : 'hover', grow: 's', dl: sweep(q.px, w) });
        pos.push({ x: q.px, y: cy, r: rr, key: rw.key });
        if (!slow || v > slow.v) slow = { v, px: q.px, cy, key: rw.key };
      });
    });
    const sl = slow as { v: number; px: number; cy: number; key: string } | null;
    if (sl) {
      const right = sl.px + 70 > w;
      const g: ChartNode[] = [];
      k.piece.valueLabel(g, right ? sl.px - 9 : sl.px + 9, sl.cy - 9, `${sl.v.toFixed(1)} ${d.unit}`, { anchor: right ? 'end' : 'start', size: 'label', halo: true });
      k.fg.push({ t: 'g', children: g, fade: true, dl: STAGGER.late, series: sl.key });
    }
    k.columns = d.rows[0]!.points.length;
    k.pick = (px, py, hidden) => {
      let best = -1;
      let bd = Infinity;
      pos.forEach((q, i) => {
        if (hidden?.has(q.key)) return;
        const dd = Math.hypot(q.x - px, q.y - py) - q.r;
        if (dd < bd) {
          bd = dd;
          best = i;
        }
      });
      return bd > 14 ? -1 : best;
    };
  },
};

/* ====================================================================== */
/* Ridgeline                                                               */
/* ====================================================================== */
export interface RidgelineData {
  caption: string;
  unit: string;
  /** The value axis runs from lo to hi. */
  domain: [number, number];
  ticks: number[];
  /** What each value in a row is ("Days"). */
  count: string;
  rows: { label: string; name: string; values: number[] }[];
}
function ridgelineDemo(): RidgelineData {
  const r = rng(91);
  const mean = [14.8, 16.1, 18.6, 20.1, 22.4, 26.2, 28.4, 28.7, 26.9, 22.8, 18.3, 15.4];
  const sd = [1.8, 2, 2.4, 2.7, 2.9, 3.4, 3.2, 3, 2.8, 2.6, 2.1, 1.7];
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return {
    caption: 'Daily high temperature by month, °C',
    unit: '°C',
    domain: [6, 38],
    ticks: [10, 20, 30],
    count: 'Days',
    rows: mean.map((m, i) => {
      const v: number[] = [];
      for (let dd = 0; dd < days[i]!; dd++) v.push(+(m + sd[i]! * gauss(r)).toFixed(1));
      return { label: MON_S[i]!, name: MON_L[i]!, values: sorted(v) };
    }),
  };
}
const ridgeline: ChartSpec<RidgelineData> = {
  id: 'ridgeline',
  name: 'Ridgeline',
  use: 'Use it to compare the shape of one measure across many ordered groups.',
  accent: 'orange',
  summary: 'Ridgeline of daily high temperatures in Lisbon for each month of 2025. Highs climb from about 15 °C in January to a peak near 29 °C in August and fall back by December; summer months spread wider.',
  height: (w, d) => {
    const stp = w < 480 ? 20 : 22;
    return Math.round(8 + stp * 2.4 + (d.rows.length - 1) * stp + 26 + 6);
  },
  demo: ridgelineDemo(),
  table: (d) => ({
    caption: d.caption,
    columns: ['Group', 'Lowest', 'Median', 'Highest', d.count],
    rows: d.rows.map((rw) => [rw.name, rw.values[0]!.toFixed(1), quant(rw.values, 0.5).toFixed(1), rw.values[rw.values.length - 1]!.toFixed(1), String(rw.values.length)]),
  }),
  build(k, { data: d, h, w }) {
    const m = { l: clamp(Math.max(32, ...d.rows.map((rw) => measure(rw.label, 12, 600) + 10)), 40, w * 0.3), right: 10, t: 8, b: 26 };
    const stp = w < 480 ? 20 : 22;
    const amp = stp * 2.4;
    const [d0, d1] = d.domain;
    const x = lin(d0, d1, m.l, w - m.right);
    const grid: number[] = [];
    for (let v = d0; v <= d1 && grid.length < MAX_CHART_STEPS; v += 0.25) grid.push(v);
    const dens = d.rows.map((rw) => kde(rw.values, grid, Math.max(0.9, silver(rw.values) * 1.1)));
    const dmax = Math.max(...dens.flat());
    const meds = d.rows.map((rw) => quant(rw.values, 0.5));
    const hot = meds.indexOf(Math.max(...meds));
    const ticksP = k.piece.texture('tick', 't2', INK_PLAIN);
    d.ticks.forEach((v, i) => tickLabel(k, k.bg, x(v), h - 8, `${v}${i === d.ticks.length - 1 ? ` ${d.unit}` : '°'}`, { anchor: 'middle' }));
    d.rows.forEach((rw, i) => {
      const base = m.t + amp + i * stp;
      const dn = dens[i]!;
      const on = i === hot;
      const pts = grid.map((g, j) => [x(g), base - (dn[j]! / dmax) * amp] as const);
      const line = `M${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join('L')}`;
      const area = `${line}L${r2(x(d1))},${r2(base)}L${r2(x(d0))},${r2(base)}Z`;
      const med = meds[i]!;
      const py = base - (dn[grid.findIndex((q) => q >= med)]! / dmax) * amp;
      tickLabel(k, k.bg, 0, Math.round(base) + 4, fit(rw.label, m.l - 10, 12, on ? 600 : 400), { full: rw.label, strong: on });
      const mk = k.mark('ridge', {
        title: rw.name,
        rows: [sw(on ? 'acc' : 't3', 'Median high', `${med.toFixed(1)} ${d.unit}`), row('Range', `${rw.values[0]!.toFixed(1)}${NDASH}${rw.values[rw.values.length - 1]!.toFixed(1)} ${d.unit}`), row(d.count, String(rw.values.length))],
      });
      const c: ChartNode[] = [];
      k.piece.rule(c, { kind: 'grid', x1: m.l, y1: Math.round(base) + 0.5, x2: w - m.right, y2: Math.round(base) + 0.5 });
      c.push({ t: 'path', d: area, fill: 'card' });
      k.piece.seriesLine(c, line, { tone: on ? 'acc' : 't3', width: on ? 'line' : 'mark', draw: false, area, ...(on ? {} : { areaFill: ticksP }) });
      k.piece.rule(c, { kind: 'drop', tone: on ? 'acc' : undefined, x1: x(med), y1: base, x2: x(med), y2: py });
      mk.nodes.push({ t: 'g', grow: 'y', dl: stagger(i), children: c });
      if (on) {
        const lab: ChartNode[] = [];
        k.piece.point(lab, x(med), py, { tone: 'acc', kind: 'ring', size: 'lg' });
        k.piece.valueLabel(lab, x(med) + 9, py - 6, `${med.toFixed(1)} ${d.unit}`, { size: 'label', halo: true });
        k.fg.push({ t: 'g', children: lab, fade: true, dl: STAGGER.late });
      }
    });
    k.start = hot;
  },
};

/* ====================================================================== */
/* Scatter                                                                 */
/* ====================================================================== */
export interface ScatterData {
  caption: string;
  xName: string;
  yName: string;
  xMax: number;
  yMax: number;
  xTicks: number[];
  yTicks: number[];
  xPrefix: string;
  channels: { key: string; label: string }[];
  points: { name: string; channel: string; x: number; y: number }[];
}
function scatterDemo(): ScatterData {
  const r = rng(123);
  const channels = [{ key: 'search', label: 'Search', rate: 0.034 }, { key: 'social', label: 'Social', rate: 0.024 }, { key: 'display', label: 'Display', rate: 0.013 }];
  const themes = ['Spring sale', 'Free trial', 'Pricing page', 'Brand terms', 'Retargeting', 'Lookalike', 'Case study', 'Product launch', 'Holiday', 'Integrations', 'Templates', 'Security'];
  const regs = ['US', 'UK', 'DE', 'FR', 'Nordics', 'APAC'];
  const used = new Set<string>();
  const out: ScatterData['points'] = [];
  channels.forEach((ch) => {
    for (let i = 0; i < 16; i++) {
      let n: string;
      do {
        n = `${themes[Math.floor(r() * themes.length)]} ${regs[Math.floor(r() * regs.length)]}`;
      } while (used.has(n));
      used.add(n);
      const sp = 2000 + r() ** 1.2 * 36000;
      out.push({ name: n, channel: ch.key, x: sp, y: Math.max(20, sp * ch.rate * (1 + 0.2 * gauss(r)) + 40 * gauss(r)) });
    }
  });
  out.push({ name: 'Webinar series', channel: 'social', x: 9400, y: 1080 });
  out.push({ name: 'Competitor terms', channel: 'search', x: 31000, y: 1880 });
  out.push({ name: 'Awareness video', channel: 'display', x: 39000, y: 140 });
  return {
    caption: 'Campaign spend and sign-ups',
    xName: 'Spend',
    yName: 'Sign-ups',
    xMax: 45000,
    yMax: 2000,
    xTicks: [0, 20000, 40000],
    yTicks: [0, 1000, 2000],
    xPrefix: '$',
    channels: channels.map(({ key, label }) => ({ key, label })),
    points: out,
  };
}
const trendOf = (pts: { x: number; y: number }[]) => {
  const n = pts.length;
  const mx = pts.reduce((a, p) => a + p.x, 0) / n;
  const my = pts.reduce((a, p) => a + p.y, 0) / n;
  const b = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  const a0 = my - b * mx;
  const ssr = pts.reduce((a, p) => a + (p.y - (a0 + b * p.x)) ** 2, 0);
  const sst = pts.reduce((a, p) => a + (p.y - my) ** 2, 0);
  return { a: a0, b, r2: 1 - ssr / sst, res: pts.map((p) => p.y - (a0 + b * p.x)) };
};
const scatterDemoData = scatterDemo();
const scatter: ChartSpec<ScatterData> = {
  id: 'scatter',
  name: 'Scatter',
  use: 'Use it to see whether two measures move together, and which points break the pattern.',
  accent: 'blue',
  summary: `Scatter of ad spend against sign-ups for ${scatterDemoData.points.length} campaigns. Sign-ups rise with spend (R² ${trendOf(scatterDemoData.points).r2.toFixed(2)}); Search converts best, Display worst. Outliers: Webinar series and Competitor terms over-perform, Awareness video under-performs.`,
  height: (w) => Math.round(clamp(w * 0.62, 260, 340)),
  demo: scatterDemoData,
  legend: (_v, d) => [
    { key: d.channels[0]!.key, label: d.channels[0]!.label, tone: 'ink' },
    { key: d.channels[1]!.key, label: d.channels[1]!.label, tone: 'ink', texture: 'ring' },
    { key: d.channels[2]!.key, label: d.channels[2]!.label, tone: 't3' },
    { label: 'Furthest from the trend', tone: 'acc' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Campaign', 'Channel', d.xName, d.yName], rows: d.points.map((p) => [p.name, d.channels.find((c) => c.key === p.channel)!.label, `${d.xPrefix}${fmtInt(Math.round(p.x))}`, fmtInt(Math.round(p.y))]) }),
  build(k, { data: d, h, w }) {
    const f = k.vframe({ max: d.yMax, fmt: (v) => abbr(v), top: 12, bottom: 26, right: 12, ticks: { lo: 0, hi: d.yMax, t: d.yTicks, step: d.yTicks[1]! - d.yTicks[0]! } });
    const x = lin(0, d.xMax, f.x0, f.x1);
    k.xLabels(d.xTicks.map((v) => ({ x: x(v), s: `${d.xPrefix}${abbr(v)}` })), h - 8, w);
    const tr = trendOf(d.points);
    const top3 = d.points.map((_p, i) => i).sort((a, b) => Math.abs(tr.res[b]!) - Math.abs(tr.res[a]!)).slice(0, 3);
    const x1 = d.xMax - 1000;
    const tg: ChartNode[] = [];
    k.piece.seriesLine(tg, `M${r2(x(0))},${r2(f.y(tr.a))}L${r2(x(x1))},${r2(f.y(tr.a + tr.b * x1))}`, { tone: 't3', width: 'mark', dash: DASH, draw: false });
    const trendTxt = `Trend · R² ${tr.r2.toFixed(2)}`;
    tickLabel(k, tg, x(x1) - 2, f.y(tr.a + tr.b * x1) - 8, trendTxt, { anchor: 'end' });
    // What an annotation has to stay clear of: the trend line and its label, and every point.
    const keep: Box[] = [...lineBoxes(x(0), f.y(tr.a), x(x1), f.y(tr.a + tr.b * x1), 4), textBox(x(x1) - 2, f.y(tr.a + tr.b * x1) - 8, measure(trendTxt, 12), 'end')];
    d.points.forEach((q) => keep.push(discBox(x(q.x), f.y(q.y), DOT.lg + 1)));
    // ... and the drop guide of every called-out point: no guide line runs through another point's name
    top3.forEach((j) => {
      const gx = x(d.points[j]!.x);
      keep.push({ x0: gx - 3, y0: f.y(d.points[j]!.y) + 8, x1: gx + 3, y1: f.yb });
    });
    const noted: Box[] = [];
    k.fg.push({ t: 'g', children: tg, fade: true, dl: STAGGER.late });
    const order = d.points.map((p, i) => ({ p, i })).sort((a, b) => a.p.x - b.p.x);
    const pos: { x: number; y: number; r: number; key: string }[] = [];
    order.forEach(({ p, i }) => {
      const cx = x(p.x);
      const cy = f.y(p.y);
      const out = top3.includes(i);
      const ch = d.channels.find((c) => c.key === p.channel)!;
      const size = out ? 'lg' : p.channel === 'search' ? 'hover' : 'md';
      const rad = DOT[size];
      const look: ChartTone = p.channel === 'display' ? 't3' : 'ink';
      const m = k.mark(p.channel, {
        title: p.name,
        rows: [sw(out ? 'acc' : look, 'Channel', ch.label), row(d.xName, `${d.xPrefix}${fmtInt(Math.round(p.x))}`), row(d.yName, fmtInt(Math.round(p.y))), row('Cost per sign-up', `$${(p.x / p.y).toFixed(2)}`)],
      });
      m.guide = `M${r2(f.x0)},${r2(cy)}H${r2(cx)}V${r2(f.yb)}`;
      if (out) {
        segment(k, k.bg, cx, cy + 8, cx, f.yb, 'acc', 'hair', { series: p.channel, fade: true, dl: STAGGER.late });
      }
      if (out) k.piece.point(m.nodes, cx, cy, { tone: 'acc', kind: 'ring', size, grow: 's', dl: sweep(cx, w) });
      else if (p.channel === 'social') k.piece.point(m.nodes, cx, cy, { tone: 'ink', kind: 'hollow', size, grow: 's', dl: sweep(cx, w) });
      else k.piece.point(m.nodes, cx, cy, { tone: look, kind: 'ring', size, grow: 's', dl: sweep(cx, w) });
      if (out) {
        // Try the sides of the point, away from the trend first; shorten the name when only a narrow gap is clear.
        const up = tr.res[i]! > 0;
        const dys = up ? [-6, 14] : [14, -6];
        const bounds = { x0: 0, y0: 0, x1: w, y1: f.yb };
        const own = discBox(cx, cy, DOT.lg + 1);
        const obstacles = [...keep.filter((b) => !overlaps(b, own, -2)), ...noted];
        let best: { t: string; sx: number; sy: number; an: 'start' | 'end'; box: Box } | null = null;
        for (const room of [Infinity, 190, 150, 120, 96, 80, 64, 52, 44]) {
          const t = Number.isFinite(room) ? fit(p.name, room) : p.name;
          const tw = measure(t, 12);
          const spots = dys.flatMap((dy) => ([[cx + 10, 'start'], [cx - 10, 'end']] as const).map(([sx, an]) => ({ t, sx, sy: cy + dy, an, box: textBox(sx, cy + dy, tw, an) })));
          best = firstClear(spots, obstacles, bounds);
          if (best) break;
        }
        if (!best) {
          // no clear gap: the name goes to the roomier side of the point, cut only to that room
          const roomR = w - 4 - (cx + 10);
          const roomL = cx - 10 - 4;
          const t = fit(p.name, Math.max(80, Math.min(190, Math.max(roomR, roomL))));
          const tw = measure(t, 12);
          const an = roomR >= roomL ? 'start' : 'end';
          const sx = an === 'start' ? cx + 10 : cx - 10;
          best = { t, sx, sy: cy + dys[0]!, an, box: textBox(sx, cy + dys[0]!, tw, an) };
        }
        noted.push(best.box);
        const g: ChartNode[] = [];
        catLabel(k, g, best.sx, best.sy, best.t, { full: p.name, anchor: best.an, halo: true });
        k.fg.push({ t: 'g', children: g, fade: true, dl: STAGGER.late, series: p.channel });
      }
      pos.push({ x: cx, y: cy, r: rad, key: p.channel });
    });
    k.pick = (px, py, hidden) => {
      let best = -1;
      let bd = Infinity;
      pos.forEach((q, i) => {
        if (hidden?.has(q.key)) return;
        const dd = Math.hypot(q.x - px, q.y - py) - q.r;
        if (dd < bd) {
          bd = dd;
          best = i;
        }
      });
      return bd > 26 ? -1 : best;
    };
  },
};

/* ====================================================================== */
/* Bubble                                                                  */
/* ====================================================================== */
export interface BubbleData {
  caption: string;
  regions: { key: string; label: string; texture: 'tick' | 'dot' | 'hatch' }[];
  xName: string;
  yName: string;
  zName: string;
  markets: { name: string; code: string; region: string; x: number; y: number; z: number }[];
  /** Each region's texture inside its tint, for print and colour-blind readers (default on). */
  patterns?: boolean | undefined;
}
const MARKETS: BubbleData['markets'] = ([
  ['Germany', 'DE', 'eu', 3.1, 92, 18.4], ['France', 'FR', 'eu', 2.7, 85, 11.2], ['United Kingdom', 'UK', 'eu', 3.4, 98, 21.6], ['Spain', 'ES', 'eu', 2.2, 71, 5.8], ['Italy', 'IT', 'eu', 2.0, 78, 6.4], ['Netherlands', 'NL', 'eu', 3.6, 104, 7.9], ['Sweden', 'SE', 'eu', 3.3, 112, 4.2],
  ['United States', 'US', 'am', 3.8, 118, 42.5], ['Canada', 'CA', 'am', 3.2, 101, 8.1], ['Brazil', 'BR', 'am', 1.7, 54, 6.9], ['Mexico', 'MX', 'am', 1.9, 61, 4.6],
  ['Japan', 'JP', 'ap', 2.9, 127, 14.8], ['Australia', 'AU', 'ap', 3.0, 108, 9.3], ['India', 'IN', 'ap', 1.4, 33, 5.1], ['Singapore', 'SG', 'ap', 3.5, 124, 3.4],
] as const).map(([name, code, region, x, y, z]) => ({ name, code, region, x, y, z }));
const bubbleR = (w: number) => clamp(w * 0.065, 16, 34);
/** Each region's colour; its texture rides inside the tint while `patterns` is on. */
const REGION_TONES = ['purple', 'orange', 'green'] as const;
const bubble: ChartSpec<BubbleData> = {
  id: 'bubble',
  name: 'Bubble',
  use: 'Use it when a third measure, shown as area, changes how two others should be read.',
  accent: 'blue',
  summary: 'Bubble chart of 15 markets: conversion rate against average order value, bubble area is annual revenue. The United States is largest at $42.5M; India and Brazil convert lowest with the smallest orders.',
  height: (w) => Math.round(clamp(w * 0.62, 260, 340)) + 16,
  demo: {
    caption: 'Markets by conversion, order value and revenue',
    regions: [{ key: 'eu', label: 'Europe', texture: 'tick' }, { key: 'am', label: 'Americas', texture: 'dot' }, { key: 'ap', label: 'Asia Pacific', texture: 'hatch' }],
    xName: 'Conversion rate',
    yName: 'Avg. order value',
    zName: 'Revenue',
    markets: MARKETS,
  },
  legend: (_v, d) => {
    const zmax = Math.max(...d.markets.map((m) => m.z));
    const vals = [5, 20, 40];
    const pat = d.patterns !== false;
    return [
      ...d.regions.map((r, i) => ({ key: r.key, label: r.label, tone: REGION_TONES[i % REGION_TONES.length] as ChartTone, texture: pat ? r.texture : undefined })),
      scaleEntry(d.zName, { kind: 'size', steps: vals.map((v) => ({ level: +Math.sqrt(v / zmax).toFixed(2), label: `$${v}M` })) }),
    ];
  },
  table: (d) => ({ caption: d.caption, columns: ['Market', 'Region', d.xName, d.yName, d.zName], rows: d.markets.map((m) => [m.name, d.regions.find((r) => r.key === m.region)!.label, `${m.x.toFixed(1)}%`, `$${m.y}`, `$${m.z}M`]) }),
  build(k, { data: d, h, w }) {
    const rmax = bubbleR(w);
    const narrow = w < 420;
    // Room for the y title above the plot and the x title under the ticks.
    const f = k.vframe({ max: 150, fmt: (v) => `$${v}`, top: 26, bottom: 42, right: 12, ticks: { lo: 20, hi: 150, t: [20, 80, 140], step: 60 } });
    const x = lin(1, 4.5, f.x0, f.x1);
    k.xLabels([1, 2, 3, 4].map((v) => ({ x: x(v), s: `${v}%` })), f.yb + 18, w);
    k.piece.axisLabel(k.bg, 0, 12, fit(d.yName, w / 2), { anchor: 'start', title: d.yName });
    k.piece.axisLabel(k.bg, f.x0 + (f.x1 - f.x0) / 2, h - 4, fit(d.xName, w / 2), { anchor: 'middle', title: d.xName });
    const zmax = Math.max(...d.markets.map((m) => m.z));
    const pat = d.patterns !== false;
    const tone = (key: string): ChartTone => REGION_TONES[Math.max(0, d.regions.findIndex((r) => r.key === key)) % REGION_TONES.length]!;
    const tex: Record<string, ChartMarkFill | undefined> = {};
    d.regions.forEach((r) => {
      tex[r.key] = pat ? k.piece.texture(r.texture, tone(r.key), { strength: 'soft', ground: false, look: 'light' }) : undefined;
    });
    const top = d.markets.reduce((a, m) => (m.z > a.z ? m : a));
    // Biggest first, smallest on top, so a small market is never buried.
    const ds = d.markets.slice().sort((p, q) => q.z - p.z);
    const bs: (Bubble & { key: string })[] = ds.map((m) => {
      const r = Math.sqrt(m.z / zmax) * rmax;
      return { cx: clamp(x(m.x), f.x0 + r + 2, f.x1 - r - 2), cy: clamp(f.y(m.y), r + 2, f.yb - r), r, tone: tone(m.region), lead: m === top, code: m.code, name: m.name, insideOnly: narrow, key: m.region, series: m.region };
    });
    const taken: Box[] = [];
    // The top market's value and name: beside its bubble wherever no other bubble is.
    const lb = bs[ds.indexOf(top)]!;
    {
      const v = `$${top.z}M`;
      const nm = fit(top.name, 140);
      const bw = Math.max(measure(v, TEXT_SIZE.label, 600), measure(nm));
      const bh = TEXT_SIZE.label + TEXT_SIZE.tick + 4;
      const others = bs.filter((q) => q !== lb).map((q) => discBox(q.cx, q.cy, q.r + 1));
      const spots = ([
        [lb.cx + lb.r + 8, lb.cy - bh / 2, 'start'],
        [lb.cx - lb.r - 8, lb.cy - bh / 2, 'end'],
        [lb.cx, lb.cy - lb.r - 6 - bh, 'middle'],
        [lb.cx, lb.cy + lb.r + 8, 'middle'],
      ] as const).map(([sx, sy, an]) => {
        const x0 = an === 'start' ? sx : an === 'end' ? sx - bw : sx - bw / 2;
        return { sx, sy, an, box: { x0, y0: sy, x1: x0 + bw, y1: sy + bh } };
      });
      const spot = firstClear(spots, others, { x0: 0, y0: 0, x1: w, y1: f.yb }) ?? spots[2]!;
      taken.push(spot.box);
      const g: ChartNode[] = [];
      k.piece.valueLabel(g, spot.sx, spot.sy + TEXT_SIZE.label * 0.85, v, { anchor: spot.an, size: 'label', halo: true });
      tickLabel(k, g, spot.sx, spot.sy + bh - 2, nm, { anchor: spot.an, halo: true, full: top.name });
      k.fg.push({ t: 'g', children: g, fade: true, dl: STAGGER.late, series: top.region });
    }
    const labels = bubbleLabels(k, bs, { x0: f.x0, y0: 0, x1: w, y1: f.yb }, taken, { halo: pat });
    ds.forEach((m, i) => {
      const b = bs[i]!;
      const rg = d.regions.find((q) => q.key === m.region)!;
      const mk = k.mark(m.region, {
        title: m.name,
        rows: [sw(b.lead ? 'acc' : b.tone, 'Region', rg.label), row(d.xName, `${m.x.toFixed(1)}%`), row(d.yName, `$${m.y}`), row(d.zName, `$${m.z.toFixed(1)}M`)],
      });
      mk.x = b.cx;
      mk.y = b.cy;
      bubbleDisc(k, mk.nodes, b, { texture: b.lead ? undefined : tex[m.region], dl: stagger(i) });
      const lab = labels[i];
      if (lab) mk.nodes.push({ t: 'g', fade: true, dl: STAGGER.late, children: lab });
      // Hover and focus: dotted guides to both axes, the exact x and y in soft pills at their ends.
      mk.guide = `M${r2(f.x0)},${r2(b.cy)}H${r2(b.cx - b.r - 3)}M${r2(b.cx)},${r2(b.cy + b.r + 3)}V${r2(f.yb)}`;
      const pins: ChartNode[] = [];
      k.piece.badge(pins, b.cx, f.yb + 14, `${m.x.toFixed(1)}%`, { tone: 'neutral' });
      k.piece.badge(pins, f.x0 - 4, b.cy, `$${m.y}`, { tone: 'neutral', anchor: 'end' });
      mk.pins = pins;
    });
    k.pick = (px, py, hidden) => pickBubble(bs, px, py, hidden);
  },
};

/* ====================================================================== */
/* Heatmap matrix                                                          */
/* ====================================================================== */
export interface HeatmapData {
  caption: string;
  measure: string;
  rows: { label: string; name: string }[];
  /** Labels of the columns ("00:00" …). */
  columns: string[];
  values: number[][];
  /** The cell that is the present moment: ringed, with `label` in the key. */
  now?: { row: number; column: number; label: string } | undefined;
}
function heatmapDemo(): HeatmapData {
  const r = rng(202);
  const curve = (h: number) => 280 + 4700 * Math.exp(-((h - 10.2) ** 2) / 5) + 4200 * Math.exp(-((h - 15) ** 2) / 6) - 900 * Math.exp(-((h - 12.6) ** 2) / 1) + 900 * Math.exp(-((h - 20.5) ** 2) / 4);
  const wk = (h: number) => 220 + 1200 * Math.exp(-((h - 11.5) ** 2) / 9) + 600 * Math.exp(-((h - 20) ** 2) / 6);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const full = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return {
    caption: 'Sessions by weekday and hour',
    measure: 'Sessions',
    rows: days.map((label, i) => ({ label, name: full[i]! })),
    columns: Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`),
    values: days.map((_d, i) =>
      Array.from({ length: 24 }, (_x, h) => {
        const v = i < 5 ? curve(h) * [1, 1.06, 1.04, 0.98, 0.86][i]! * (i === 4 && h > 13 ? 0.78 : 1) : wk(h) * (i === 5 ? 1 : 0.86);
        return Math.max(60, Math.round(v * (1 + 0.07 * gauss(r))));
      }),
    ),
  };
}
/** Calm dots: every hour is one dot of one size; only its heat step (chart.heat blue 1–4, the Heatmap Table's shades) changes. */
const HEAT_TONES: readonly ChartTone[] = ['heat1', 'heat2', 'heat3', 'heat4'];
/** Under a tenth of the scale an hour is quiet: a dot in the lightest hairline colour. */
const HEAT_QUIET = 0.1;
const heatTone = (v: number, mx: number): ChartTone => (v / mx < HEAT_QUIET ? 'heat0' : HEAT_TONES[heatStep(v, 0, mx) - 1]!);
const heatGeom = (w: number, labels: readonly string[] = [], now = false) => {
  // a label column as wide as the longest row label (up to a third of the card), so a name never runs under the first cells
  const lw = Math.ceil(Math.max(0, ...labels.map((s) => measure(s, TICK_SIZE)))) + 10;
  // the top keeps room for the peak Badge; a now marker adds its Badge under the hour labels
  const m = { l: Math.max(36, Math.min(lw, w * 0.34)), t: BADGE.height + 12, b: 22 + (now ? BADGE.height + 6 : 0) };
  const cw = (w - m.l) / 24;
  const ch = clamp(cw * 1.4, 22, 34);
  // one dot size for every hour: about half the cell, 5 to 12 px across
  const r = clamp(Math.min(cw, ch) * 0.24, 2.5, 6);
  return { m, cw, ch, r };
};
const heatmap: ChartSpec<HeatmapData> = {
  id: 'heatmap',
  name: 'Heatmap matrix',
  use: 'Use it for a measure across two categorical axes, such as when in the week people show up.',
  accent: 'blue',
  summary: 'Heatmap of sessions by weekday and hour. Weekdays peak around 10:00 and 15:00 with up to about 5,000 sessions an hour; weekends stay low, with a late-morning bump.',
  height: (w, d) => {
    const { m, ch } = heatGeom(w, d.rows.map((r) => r.label), !!d.now);
    return Math.round(m.t + ch * d.rows.length + m.b);
  },
  demo: heatmapDemo(),
  legend: (_v, d) => {
    const mx = niceMax(Math.max(...d.values.flat()), 6);
    return [
      scaleEntry(`${d.measure} per hour`, { kind: 'ramp', steps: [{ level: 0, label: '0', tone: 'heat0' }, { level: 0.25, tone: 'heat1' }, { level: 0.5, label: abbr(mx / 2), tone: 'heat2' }, { level: 0.75, tone: 'heat3' }, { level: 1, label: abbr(mx), tone: 'heat4' }] }, 'heat4'),
      ...(d.now ? [{ label: `Now, ${d.now.label}`, tone: 'ink' as const, texture: 'ring' as const }] : []),
    ];
  },
  table: (d) => ({ caption: d.caption, columns: ['Row', ...d.columns], rows: d.rows.map((rw, i) => [rw.name, ...d.values[i]!.map(fmtInt)]) }),
  build(k, { data: d, w }) {
    const { m, cw, ch, r } = heatGeom(w, d.rows.map((r) => r.label), !!d.now);
    const nR = d.rows.length;
    const nC = d.columns.length;
    const mx = niceMax(Math.max(...d.values.flat()), 6);
    const yb = m.t + ch * nR + 16;
    k.xLabels(Array.from({ length: Math.ceil(nC / 3) }, (_, i) => ({ x: m.l + cw * (i * 3 + 0.5), s: d.columns[i * 3]!.slice(0, 2) })), yb, w);
    let pk = { v: -1, ri: 0, c: 0 };
    d.values.forEach((rw, ri) => rw.forEach((v, c) => {
      if (v > pk.v) pk = { v, ri, c };
    }));
    d.rows.forEach((rw, ri) => {
      const y0 = m.t + ri * ch;
      const rl = fitText(rw.label, m.l - 10, TICK_SIZE);
      tickLabel(k, k.bg, 0, y0 + ch / 2 + 4, rl.s, { title: rl.title });
      const total = d.values[ri]!.reduce((a, b) => a + b, 0);
      d.values[ri]!.forEach((v, c) => {
        const tone = heatTone(v, mx);
        const withIdx: number[] = [];
        for (let a = 0; a < nC; a++) if (a !== c) withIdx.push(ri * nC + a);
        for (let b = 0; b < nR; b++) if (b !== ri) withIdx.push(b * nC + c);
        const mk = k.mark('cell', {
          title: `${rw.name}, ${d.columns[c]}${NDASH}${d.columns[(c + 1) % nC]}`,
          rows: [sw(tone, d.measure, fmtInt(v)), row('Share of day', `${((v / total) * 100).toFixed(1)}%`)],
          ...(ri === pk.ri && c === pk.c ? { badge: { label: 'Peak', tone: 'brand' as const } } : {}),
        }, [m.l + c * cw, y0, cw, ch]);
        mk.with = withIdx;
        disc(k, mk.nodes, m.l + c * cw + cw / 2, y0 + ch / 2, r, tone, { fade: true, dl: stagger(ri, { step: 'wide' }) });
      });
    });
    // rings sit 2 px clear of the dot (concentric with it), the peak in the strongest shade, the present moment in ink
    const ring = 2 + STROKE.hair;
    if (d.now) {
      const nx = m.l + d.now.column * cw + cw / 2;
      disc(k, k.fg, nx, m.t + d.now.row * ch + ch / 2, r + ring, 'none', { outline: 'ink', fade: true, dl: STAGGER.late });
      k.piece.badge(k.fg, nx, yb + 8 + BADGE.height / 2, 'Now', { tone: 'neutral', dl: STAGGER.late });
    }
    const px = m.l + pk.c * cw + cw / 2;
    disc(k, k.fg, px, m.t + pk.ri * ch + ch / 2, r + ring, 'none', { outline: 'heat4', fade: true, dl: STAGGER.late });
    // the peak: a soft Badge over its column (no leader line), kept inside the card
    const label = `${abbr(pk.v)} peak · ${d.rows[pk.ri]!.label} ${d.columns[pk.c]}`;
    const bw = Math.ceil(measure(label, BADGE.fontSize, 500)) + BADGE.paddingInline * 2;
    k.piece.badge(k.fg, clamp(px, bw / 2, w - bw / 2), BADGE.height / 2, label, { tone: 'brand', dl: STAGGER.late });
    k.columns = nC;
    k.start = pk.ri * nC + pk.c;
  },
};

/* ====================================================================== */
/* Correlation matrix                                                      */
/* ====================================================================== */
export interface CorrelationData {
  caption: string;
  labels: string[];
  /** Lower triangle: row i holds the i values against the labels before it. */
  lower: number[][];
}
const strength = (v: number) => {
  const a = Math.abs(v);
  if (a <= 0.1) return 'No clear link';
  return `${a > 0.6 ? 'Strong' : a > 0.3 ? 'Moderate' : 'Weak'} ${v < 0 ? 'negative' : 'positive'}`;
};
const correlation: ChartSpec<CorrelationData> = {
  id: 'correlation',
  name: 'Correlation matrix',
  use: 'Use it to scan how every pair of measures relates, before picking a pair to plot.',
  accent: 'blue',
  summary: 'Correlation matrix of seven web metrics. Pages per session and session length are strongly positive (0.71); bounce rate is strongly negative with pages per session (−0.66). Sessions barely correlate with anything.',
  height: (w, d) => {
    const cs = Math.floor(clamp((w - 118) / d.labels.length, 26, 56));
    return Math.max(220, 2 + d.labels.length * cs + 4);
  },
  demo: {
    caption: 'Pairwise correlation between web metrics',
    labels: ['Sessions', 'Pages per session', 'Session length', 'Bounce rate', 'Conversion rate', 'Order value', 'Return rate'],
    lower: [[], [0.18], [0.12, 0.71], [-0.08, -0.66, -0.58], [0.05, 0.48, 0.41, -0.52], [-0.04, 0.22, 0.27, -0.19, -0.12], [0.02, -0.09, -0.14, 0.11, -0.21, 0.34]],
  },
  legend: () => [
    scaleEntry('Hatched = negative, solid = positive; size = strength', {
      kind: 'size',
      steps: ([[1, `${MINUS}1`, 'hatch'], [0.6, `${MINUS}0.5`, 'hatch'], [0.15, '0', 'solid'], [0.6, '+0.5', 'solid'], [1, '+1', 'solid']] as const).map(([level, label, texture]) => ({ level, label, texture })),
    }, 'acc'),
  ],
  table: (d) => {
    const rows: string[][] = [];
    for (let i = 1; i < d.labels.length; i++) for (let j = 0; j < i; j++) rows.push([`${d.labels[i]} × ${d.labels[j]}`, minus(d.lower[i]![j]!), strength(d.lower[i]![j]!)]);
    return { caption: d.caption, columns: ['Pair', 'Correlation', 'Strength'], rows };
  },
  build(k, { data: d, w }) {
    const n = d.labels.length;
    const cs = Math.floor(clamp((w - 118) / n, 26, 56));
    const rmax = cs / 2 - 2;
    const hp = k.piece.texture('hatch', 'acc', INK_HATCH);
    const cells: { row: number; col: number }[] = [];
    for (let i = 0; i < n; i++) {
      const y0 = 2 + i * cs;
      catLabel(k, k.bg, i * cs + 8, y0 + cs / 2 + 4, fit(d.labels[i]!, w - i * cs - 10), { full: d.labels[i]! });
      for (let j = 0; j < i; j++) {
        const v = d.lower[i]![j]!;
        const a = Math.abs(v);
        const x0 = j * cs;
        const cx = x0 + cs / 2;
        const cy = y0 + cs / 2;
        const mk = k.mark('cell', { title: `${d.labels[i]} × ${d.labels[j]}`, rows: [sw(a <= 0.1 ? 't2' : 'acc', 'Correlation', minus(v)), row('Reading', strength(v))] }, [x0, y0, cs, cs]);
        cells.push({ row: i, col: j });
        k.piece.point(mk.nodes, cx, cy, { tone: 't2', size: 'xs' });
        const r = a <= 0.1 ? DOT.sm : Math.max(DOT.md, rmax * a);
        const dl = stagger(i, { step: 'wide' });
        if (a <= 0.1) disc(k, mk.nodes, cx, cy, r, 't2', { fade: true, dl });
        else if (v > 0) disc(k, mk.nodes, cx, cy, r, 'acc', { fade: true, dl });
        else disc(k, mk.nodes, cx, cy, r - 0.6, hp, { outline: 'acc', fade: true, dl });
        const txt = minus(v);
        const tw = measure(txt, 12);
        // The value stays inside its circle, and a negative one (hatched) sits on a solid card backing so it reads against the hatch.
        if (a > 0.1 && tw + (v < 0 ? 4 : 8) <= 2 * r) {
          if (v < 0) mk.nodes.push({ t: 'rect', x: cx - tw / 2 - 1, y: cy - 8, w: tw + 2, h: 16, r: RADIUS.xs, fill: 'card' });
          k.piece.valueLabel(mk.nodes, cx, cy + 4, txt, { anchor: 'middle', size: 'tick', ...(v > 0 ? { tone: 'card' as ChartTone } : {}) });
        }
      }
    }
    k.nav = (key, i) => {
      const c = cells[i]!;
      let r = c.row;
      let cc = c.col;
      if (key === 'ArrowLeft') cc--;
      else if (key === 'ArrowRight') cc++;
      else if (key === 'ArrowUp') r--;
      else if (key === 'ArrowDown') r++;
      else return null;
      const nx = cells.findIndex((o) => o.row === r && o.col === cc);
      return nx < 0 ? i : nx;
    };
  },
};

/* ====================================================================== */
/* Radar / spider                                                          */
/* ====================================================================== */
export interface RadarData {
  caption: string;
  /** Scores run from 0 to this value. */
  max: number;
  criteria: string[];
  series: { key: string; name: string; tone: ChartTone; values: number[] }[];
}
const radar: ChartSpec<RadarData> = {
  id: 'radar',
  name: 'Radar / spider',
  use: 'Use it to compare two or three profiles across the same handful of scored criteria.',
  accent: 'blue',
  variants: [['filled', 'Filled'], ['outline', 'Outline']],
  summary: 'Radar chart scoring three vendors on six criteria out of 10. Northwind leads on reliability and security, Contoso on support, Fabrikam on speed and price.',
  height: (w) => Math.round(clamp(w * 0.7, 260, 340)),
  demo: {
    caption: 'Vendor scores out of 10',
    max: 10,
    criteria: ['Speed', 'Reliability', 'Support', 'Price', 'Integrations', 'Security'],
    series: [
      { key: 'nw', name: 'Northwind', tone: 'acc', values: [8, 9, 6, 5, 8, 9] },
      { key: 'ct', name: 'Contoso', tone: 'purple', values: [6, 7, 9, 8, 6, 7] },
      { key: 'fb', name: 'Fabrikam', tone: 'orange', values: [9, 6, 5, 9, 7, 6] },
    ],
  },
  legend: (_v, d) => d.series.map((s, i) => ({ key: s.key, label: s.name, tone: s.tone, texture: i === 0 ? 'line' : i === 1 ? 'hatch' : 'dot' })),
  table: (d) => ({ caption: d.caption, columns: ['Criterion', ...d.series.map((s) => s.name)], rows: d.criteria.map((c, i) => [c, ...d.series.map((s) => String(s.values[i]))]) }),
  build(k, { data: d, variant, h, w }) {
    const n = d.criteria.length;
    const cx = w / 2;
    const cy = h / 2 + 4;
    const reserve = clamp(Math.max(...d.criteria.map((c) => measure(c, 12) + 14)), 64, w * 0.28);
    const R = Math.min(h / 2 - 26, w / 2 - reserve);
    const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i: number, v: number): [number, number] => [r2(cx + Math.cos(ang(i)) * R * (v / d.max)), r2(cy + Math.sin(ang(i)) * R * (v / d.max))];
    [2, 4, 6, 8, 10].forEach((v) => k.piece.seriesLine(k.bg, `M${d.criteria.map((_c, i) => pt(i, v).join(',')).join('L')}Z`, { tone: v === d.max ? 't3' : 't2', width: 'hair', draw: false }));
    d.criteria.forEach((c, i) => {
      const [x1, y1] = pt(i, d.max);
      segment(k, k.bg, cx, cy, x1, y1, 't1', 'hair');
      const [lx, ly] = pt(i, d.max * 1.14);
      const co = Math.cos(ang(i));
      const an = co > 0.3 ? 'start' : co < -0.3 ? 'end' : 'middle';
      const room = an === 'start' ? w - lx - 2 : an === 'end' ? lx - 2 : 2 * Math.min(lx, w - lx) - 4;
      catLabel(k, k.bg, lx, ly + 4, fit(c, room), { full: c, anchor: an });
    });
    // The scale labels sit on the rings between two spokes (never under the markers on the top spoke), on a halo.
    const mid = ang(0) + Math.PI / n;
    [5, 10].forEach((v) => tickLabel(k, k.fg, cx + Math.cos(mid) * R * (v / d.max) * Math.cos(Math.PI / n) + 4, cy + Math.sin(mid) * R * (v / d.max) * Math.cos(Math.PI / n) + 4, String(v), { halo: true }));
    const fills: ChartMarkFill[] = [];
    fills[1] = k.piece.texture('hatch', 'purple', { strength: 'soft', ground: false, look: 'airy' });
    fills[2] = k.piece.texture('dot', 'orange', { strength: 'strong', ground: false, look: 'light' });
    const start: number[] = [];
    d.series.forEach((s, si) => {
      start[si] = k.marks.length;
    });
    const idx = (si: number, i: number) => si * n + i;
    d.series.forEach((s, si) => {
      s.values.forEach((v, i) => {
        const [px, py] = pt(i, v);
        const mk = k.mark(s.key, {
          title: d.criteria[i]!,
          rows: d.series.map((o) => sw(o.tone, o.name, `${o.values[i]} / ${d.max}`, o.key === s.key)),
        });
        mk.with = d.criteria.map((_c, j) => idx(si, j)).filter((j) => j !== idx(si, i));
        if (i === 0) {
          const path = `M${s.values.map((val, j) => pt(j, val).join(',')).join('L')}Z`;
          k.piece.seriesLine(mk.nodes, path, { tone: s.tone, width: 'line', dash: SERIES_DASH[si], draw: false, fade: true, dl: stagger(si * 2, { step: 'wide' }), ...(variant === 'filled' ? { area: path, ...(si === 0 ? { areaOpacity: OPACITY.area } : { areaFill: fills[si]! }) } : {}) });
        }
        k.piece.point(mk.nodes, px, py, { tone: s.tone, kind: si === 0 ? 'ring' : 'hollow', size: si === 0 ? 'hover' : 'md', fade: true, dl: stagger(si * 2, { step: 'wide' }) });
      });
    });
    const pos = k.marks.map((_m, i) => {
      const si = Math.floor(i / n);
      return { ...(() => { const [x, y] = pt(i % n, d.series[si]!.values[i % n]!); return { x, y }; })(), key: d.series[si]!.key };
    });
    k.pick = (px, py, hidden) => {
      let best = -1;
      let bd = Infinity;
      pos.forEach((q, i) => {
        if (hidden?.has(q.key)) return;
        const dd = Math.hypot(q.x - px, q.y - py);
        if (dd < bd) {
          bd = dd;
          best = i;
        }
      });
      return bd > 26 ? -1 : best;
    };
    k.columns = n;
  },
};

/* ====================================================================== */
/* Parallel coordinates                                                    */
/* ====================================================================== */
export interface ParallelData {
  caption: string;
  /** What each line is ("accounts"). */
  noun: string;
  groupLabel: string;
  dims: { label: string; log?: boolean; domain: [number, number]; ticks: number[]; format: 'int' | 'usd' | 'pct' | 'signed' | 'plain' }[];
  groups: { key: string; name: string; tone: ChartTone }[];
  items: { name: string; group: string; values: number[] }[];
}
function fmtDim(f: ParallelData['dims'][number]['format'], v: number) {
  switch (f) {
    case 'int':
      return fmtInt(v);
    case 'usd':
      return `$${abbr(v)}`;
    case 'pct':
      return `${v}%`;
    case 'signed':
      return v < 0 ? `${MINUS}${-v}` : String(v);
    default:
      return String(v);
  }
}
function parallelDemo(): ParallelData {
  const r = rng(404);
  const pre = ['Blue', 'North', 'Bright', 'Iron', 'Silver', 'Cedar', 'Harbor', 'Summit', 'Pine', 'Atlas', 'Nova', 'Vertex', 'Lumen', 'Orbit', 'Delta', 'Echo'];
  const suf = ['Labs', 'Health', 'Logistics', 'Studio', 'Foods', 'Systems', 'Retail', 'Energy', 'Media', 'Bank', 'Works', 'Travel'];
  const used = new Set<string>();
  const items: ParallelData['items'] = [];
  const spec: [string, number, number, number, number][] = [['starter', 30, 3, 25, 18], ['growth', 22, 20, 150, 32], ['ent', 12, 120, 900, 45]];
  spec.forEach(([p, n, s0, s1, price]) => {
    for (let i = 0; i < n; i++) {
      let nm: string;
      do {
        nm = `${pre[Math.floor(r() * pre.length)]} ${suf[Math.floor(r() * suf.length)]}`;
      } while (used.has(nm));
      used.add(nm);
      const seats = Math.round(Math.exp(lerp(Math.log(s0), Math.log(s1), r())));
      const mrr = Math.round(seats * price * (0.85 + 0.3 * r()));
      const act = clamp(Math.round(52 + 30 * r() + (p === 'ent' ? 6 : 0) + 6 * gauss(r)), 22, 98);
      const nps = clamp(Math.round(-10 + act * 0.7 + 14 * gauss(r)), -30, 85);
      const tix = clamp(Math.round(Math.sqrt(seats) * (1.2 + r()) + 2 * gauss(r)), 0, 60);
      const risk = clamp(Math.round(78 - act * 0.62 - nps * 0.28 + 6 * gauss(r)), 2, 64);
      items.push({ name: nm, group: p, values: [seats, mrr, act, nps, tix, risk] });
    }
  });
  return {
    caption: 'Customer accounts',
    noun: 'accounts',
    groupLabel: 'Plan',
    dims: [
      { label: 'Seats', log: true, domain: [2, 1000], ticks: [2, 10, 100, 1000], format: 'int' },
      { label: 'MRR', log: true, domain: [50, 50000], ticks: [100, 1000, 10000, 50000], format: 'usd' },
      { label: 'Weekly active', domain: [0, 100], ticks: [0, 25, 50, 75, 100], format: 'pct' },
      { label: 'NPS', domain: [-40, 100], ticks: [-40, 0, 50, 100], format: 'signed' },
      { label: 'Tickets / mo', domain: [0, 60], ticks: [0, 20, 40, 60], format: 'plain' },
      { label: 'Churn risk', domain: [0, 70], ticks: [0, 35, 70], format: 'pct' },
    ],
    groups: [{ key: 'starter', name: 'Starter', tone: 't2' }, { key: 'growth', name: 'Growth', tone: 't3' }, { key: 'ent', name: 'Enterprise', tone: 'acc' }],
    items,
  };
}
const parallel: ChartSpec<ParallelData> = {
  id: 'parallel',
  name: 'Parallel coordinates',
  use: 'Use it to find groups across many measures at once: drag on any axis to filter.',
  accent: 'orange',
  summary: 'Parallel coordinates of 64 customer accounts across seats, monthly revenue, weekly active share, NPS, tickets per month and churn risk. Accounts with low weekly activity and low NPS carry the highest churn risk.',
  minWidth: 680,
  height: () => 320,
  demo: parallelDemo(),
  legend: (_v, d) => d.groups.map((g) => ({ key: g.key, label: g.name, tone: g.tone, texture: 'line' as const })),
  table: (d) => ({ caption: d.caption, columns: ['Name', d.groupLabel, ...d.dims.map((x) => x.label)], rows: d.items.map((a) => [a.name, d.groups.find((g) => g.key === a.group)!.name, ...a.values.map((v, i) => fmtDim(d.dims[i]!.format, v))]) }),
  build(k, { data: d, h, w, filters }) {
    // the axis ends carry the range above and below the line band: no value label sits where a polyline runs
    const m = { l: 44, right: 44, t: 50, b: 30 };
    const nD = d.dims.length;
    const ax = (i: number) => m.l + (i * (w - m.l - m.right)) / (nD - 1);
    const top = m.t;
    const bot = h - m.b;
    const ah = bot - top;
    const frac = (dm: ParallelData['dims'][number], v: number) => clamp(dm.log ? (Math.log(v) - Math.log(dm.domain[0])) / (Math.log(dm.domain[1]) - Math.log(dm.domain[0])) : (v - dm.domain[0]) / (dm.domain[1] - dm.domain[0]), 0, 1);
    const py = (dm: ParallelData['dims'][number], v: number) => bot - frac(dm, v) * ah;
    d.dims.forEach((dm, i) => {
      const x = Math.round(ax(i)) + 0.5;
      // a title keeps a clear 16px gap to its neighbours: an inner one has its spacing less that gap; an end one,
      // which may be pushed in from the card's edge, has its margin and half the spacing less half the gap
      const sp = (w - m.l - m.right) / (nD - 1);
      const room = i === 0 ? m.l + sp / 2 - 8 : i === nD - 1 ? m.right + sp / 2 - 8 : sp - 16;
      const ttl = fit(dm.label, Math.max(40, room), 12, 600);
      const ins = inside(x, measure(ttl, 12, 600), 0, w);
      catLabel(k, k.bg, ins.x, 14, ttl, { full: dm.label, anchor: ins.anchor, strong: true });
      segment(k, k.bg, x, top, x, bot, 't1', 'hair');
      // a plain axis: only its range, the top value above the band and the bottom value below it
      const ends: [number, number][] = [[dm.domain[1], top - 14], [dm.domain[0], bot + 22]];
      ends.forEach(([v, y]) => {
        const txt = fmtDim(dm.format, v);
        const at = inside(x, measure(txt, 12), 0, w);
        tickLabel(k, k.bg, at.x, y, txt, { anchor: at.anchor });
      });
    });
    const order = d.items.slice().sort((p, q) => d.groups.findIndex((g) => g.key === p.group) - d.groups.findIndex((g) => g.key === q.group) || p.values[0]! - q.values[0]!);
    const active = Object.keys(filters).length > 0;
    let nIn = 0;
    order.forEach((a, i) => {
      const g = d.groups.find((q) => q.key === a.group)!;
      const ok = Object.entries(filters).every(([kk, [f0, f1]]) => {
        const f = frac(d.dims[Number(kk)]!, a.values[Number(kk)]!);
        return f >= f0 && f <= f1;
      });
      if (ok) nIn++;
      const path = `M${a.values.map((v, j) => `${r2(ax(j))},${r2(py(d.dims[j]!, v))}`).join('L')}`;
      const mk = k.mark(a.group, { title: a.name, rows: [sw(g.tone, d.groupLabel, g.name), ...a.values.map((v, j) => row(d.dims[j]!.label, fmtDim(d.dims[j]!.format, v)))] });
      mk.nodes.push({ t: 'path', d: path, stroke: 'none', sw: HIT.stroke });
      k.piece.seriesLine(mk.nodes, path, { tone: ok ? g.tone : 't1', width: a.group === 'ent' ? 'mark' : 'hair', draw: true, dl: stagger(i, { step: 'tight', max: STAGGER.late }) });
    });
    k.filter = {
      axes: d.dims.map((_dm, i) => ({ id: String(i), x: ax(i), top, bottom: bot })),
      status: active ? `Showing ${nIn} of ${order.length} ${d.noun}` : `${order.length} ${d.noun} · drag on an axis to filter`,
      clear: 'Clear filters',
      active,
    };
    k.start = 0;
  },
};

export const distributionCharts = {
  histogram,
  boxplot,
  violin,
  beeswarm,
  ridgeline,
  scatter,
  bubble,
  heatmap,
  correlation,
  radar,
  parallel,
} as const;
