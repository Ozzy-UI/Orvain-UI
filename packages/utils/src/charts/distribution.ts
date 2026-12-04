import { ChartKit, MINUS, barPath, fmtInt, fmtTrim, measure } from './kit';
import type { ChartSpec } from './spec';
import type { ChartArt, ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';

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
function kde(vals: number[], grid: number[], bw: number) {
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
function silver(vals: number[]) {
  const s = vals.slice().sort((a, b) => a - b);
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
  for (let v = 0; v <= max + step * 1e-6; v += step) t.push(+v.toFixed(10));
  return { lo: 0, hi: max, t, step };
};
const minus = (v: number) => (v < 0 ? MINUS : '') + Math.abs(v).toFixed(2);
const DOW_S = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON_S = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** A small drawing for the legend, built with its own kit. */
function art(w: number, h: number, id: string, draw: (k: ChartKit) => void): ChartArt {
  const k = new ChartKit(`lg-${id}`, w, h);
  draw(k);
  return { w, h, nodes: k.bg, patterns: k.patterns };
}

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
    rows: Array.from({ length: Math.ceil(d.max / 10) }, (_, i) => [`${d.prefix}${i * 10}${NDASH}${d.prefix}${i * 10 + 10}`, String(d.values.filter((v) => v >= i * 10 && v < i * 10 + 10).length)]),
  }),
  build(k, { data: d, variant, h }) {
    const bw = Number(variant) || 10;
    const n = Math.ceil(d.max / bw);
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
    for (let v = 0; v <= d.max; v += 40) xs.push({ x: x(v), s: `${d.prefix}${v}` });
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
      m.nodes.push({ t: 'g', grow: 'y', dl: Math.round((i * 380) / n), children });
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
  build(k, { data: d, h }) {
    const stats = d.groups.map((g) => boxStats(g.values));
    const max = niceMax(Math.max(...stats.map((s) => s.v[s.v.length - 1]!)), 3);
    const t = zeroTicks(max, 3);
    const f = k.vframe({ max, fmt: (v) => `${v}${v === t.hi ? ` ${d.unit}` : ''}`, top: 12, bottom: 26, right: 8, ticks: t });
    const band = (f.x1 - f.x0) / d.groups.length;
    const bw = Math.min(46, band * 0.46);
    const worst = stats.reduce((a, s, i) => (s.q2 > stats[a]!.q2 ? i : a), 0);
    const box = k.tickPat('t2', 2, 2);
    stats.forEach((s, i) => {
      const g = d.groups[i]!;
      const cx = f.x0 + band * (i + 0.5);
      k.text(k.bg, cx, h - 8, g.name, { anchor: 'middle', strong: i === worst });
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
      const ln = (x1: number, x2: number, y1: number, y2: number) => k.line(c, x1, y1, x2, y2, 'plain', { stroke: 't3', sw: 1.5 });
      ln(cx, cx, f.y(s.hi), f.y(s.q3));
      ln(cx, cx, f.y(s.q1), f.y(s.lo));
      ln(cx - bw * 0.2, cx + bw * 0.2, f.y(s.hi), f.y(s.hi));
      ln(cx - bw * 0.2, cx + bw * 0.2, f.y(s.lo), f.y(s.lo));
      k.bar(c, cx - bw / 2, f.y(s.q3), cx + bw / 2, f.y(s.q1), 'a', box, { r: 4 });
      c.push({ t: 'path', d: barPath(cx - bw / 2, f.y(s.q3), cx + bw / 2, f.y(s.q1), 'a', 4), stroke: 't2', sw: 1 });
      c.push({ t: 'rect', x: r2(cx - bw / 2 - 3), y: r2(f.y(s.q2) - 1.5), w: r2(bw + 6), h: 3, r: 1.5, fill: 'acc' });
      s.out.forEach((v) => k.circle(c, cx, f.y(v), 2, 't3'));
      m.nodes.push({ t: 'g', grow: 'y', dl: i * 80, children: c });
      if (i === worst) {
        const lab: ChartNode[] = [];
        k.text(lab, cx - bw / 2 - 6, f.y(s.q3) - 6, `${Math.round(s.q2)} ${d.unit}`, { anchor: 'end', kind: 'vlab', halo: true });
        k.fg.push({ t: 'g', children: lab, fade: true, dl: 650 });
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
    for (let v = 0; v <= d.max; v += 0.5) grid.push(v);
    const dens = d.groups.map((g) => kde(g.values, grid, silver(g.values) * 1.05));
    const dmax = Math.max(...dens.flat());
    const band = (f.x1 - f.x0) / d.groups.length;
    const half = Math.min(band * 0.4, 70);
    const fillP = k.hatch('t2', 4, 1.5, undefined, { angle: 90 });
    d.groups.forEach((g, i) => {
      const cx = f.x0 + band * (i + 0.5);
      const dn = dens[i]!;
      const first = g.values[0]!;
      const last = g.values[g.values.length - 1]!;
      const pts = grid.map((v, j) => [(dn[j]! / dmax) * half, f.y(v)] as const).filter((_q, j) => dn[j]! / dmax > 0.004 || (grid[j]! >= first && grid[j]! <= last));
      const d0 = `M${pts.map((q) => `${r2(cx + q[0])},${r2(q[1])}`).join('L')}L${pts.slice().reverse().map((q) => `${r2(cx - q[0])},${r2(q[1])}`).join('L')}Z`;
      k.text(k.bg, cx, h - 8, g.name, { anchor: 'middle' });
      const q1 = quant(g.values, 0.25);
      const q2 = quant(g.values, 0.5);
      const q3 = quant(g.values, 0.75);
      const m = k.mark('v', {
        title: g.name,
        rows: [sw('acc', 'Median', `${q2.toFixed(1)} ${d.unit}`), sw('ink', 'Middle 50%', `${q1.toFixed(1)}${NDASH}${q3.toFixed(1)} ${d.unit}`), row('90th percentile', `${quant(g.values, 0.9).toFixed(1)} ${d.unit}`), row(d.count, fmtInt(g.values.length))],
      }, [cx - band / 2, f.top, band, f.yb - f.top]);
      const c: ChartNode[] = [];
      c.push({ t: 'path', d: d0, fill: fillP });
      c.push({ t: 'path', d: d0, stroke: 't3', sw: 1 });
      c.push({ t: 'rect', x: cx - 2, y: r2(f.y(q3)), w: 4, h: r2(f.y(q1) - f.y(q3)), r: 2, fill: 'ink' });
      k.circle(c, cx, f.y(q2), 6.5, 'acc', { halo: true });
      k.circle(c, cx, f.y(q2), 3.5, 'acc');
      m.nodes.push({ t: 'g', grow: 's', dl: i * 100, children: c });
      const lab: ChartNode[] = [];
      const txt = `${q2.toFixed(1)} ${d.unit}`;
      const right = cx + 12 + measure(txt, 13, 600) < w - 2;
      k.text(lab, right ? cx + 12 : cx - 12, f.y(q2) + 4, txt, { anchor: right ? 'start' : 'end', kind: 'vlab', halo: true });
      k.fg.push({ t: 'g', children: lab, fade: true, dl: 650 });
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
  const m = { l: 62, r: 10, t: 22, b: 26 };
  const rr = W < 480 ? 3 : 3.5;
  const D = rr * 2 + 1;
  const x = lin(0, d.max, m.l, W - m.r);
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
    const hatchP = k.hatch('acc', 7, 1, undefined, { op: 0.22 });
    k.bg.push({ t: 'rect', x: r2(x(d.poor)), y: m.t - 4, w: r2(w - m.r - x(d.poor)), h: h - m.b - m.t + 4, r: 6, fill: hatchP });
    for (let v = 0; v <= d.max; v++) k.text(k.bg, x(v), h - 8, `${v}${v === d.max ? ` ${d.unit}` : ''}`, { anchor: 'middle' });
    ([[d.good, '← Good', 'end', -5], [d.poor, 'Poor →', 'start', 5]] as const).forEach(([v, t, an, dx]) => {
      const px = Math.round(x(v)) + 0.5;
      k.line(k.bg, px, m.t - 4, px, h - m.b, 'drop');
      k.text(k.bg, px + dx, m.t - 8, t, { anchor: an });
    });
    k.line(k.bg, m.l, h - m.b + 0.5, w - m.r, h - m.b + 0.5, 'base');
    const tone = (v: number): ChartTone => (v <= d.good ? 't3' : v <= d.poor ? 'ink' : 'acc');
    let slow: { v: number; px: number; cy: number; key: string } | null = null;
    const pos: { x: number; y: number; r: number; key: string }[] = [];
    lay.forEach((pts, ri) => {
      const rw = d.rows[ri]!;
      const cy0 = m.t + band * (ri + 0.5);
      if (ri) k.line(k.bg, m.l, Math.round(m.t + band * ri) + 0.5, w - m.r, Math.round(m.t + band * ri) + 0.5, 'grid');
      k.text(k.bg, 0, cy0 + 4, rw.name, { kind: 'cat' });
      pts.forEach((q) => {
        const cy = variant === 'swarm' ? cy0 + q.sy : cy0 + (q.p.jitter - 0.5) * Math.min(band - 2 * (rr * 2 + 1), 44);
        const v = q.p.value;
        const rating = v <= d.good ? 'Good' : v <= d.poor ? 'Needs work' : 'Poor';
        const mk = k.mark(rw.key, { title: q.p.label, rows: [sw(tone(v), rw.name, `${v.toFixed(2)} ${d.unit}`), row('Rating', rating)] });
        k.circle(mk.nodes, q.px, cy, rr, tone(v), { grow: 's', dl: Math.round((q.px / w) * 500), outline: 'card' });
        pos.push({ x: q.px, y: cy, r: rr, key: rw.key });
        if (!slow || v > slow.v) slow = { v, px: q.px, cy, key: rw.key };
      });
    });
    const sl = slow as { v: number; px: number; cy: number; key: string } | null;
    if (sl) {
      k.circle(k.bg, sl.px, sl.cy, rr + 3, 'acc', { halo: true, series: sl.key });
      const right = sl.px + 70 > w;
      const g: ChartNode[] = [];
      k.text(g, right ? sl.px - 9 : sl.px + 9, sl.cy - 9, `${sl.v.toFixed(1)} ${d.unit}`, { anchor: right ? 'end' : 'start', kind: 'vlab', halo: true });
      k.fg.push({ t: 'g', children: g, fade: true, dl: 650, series: sl.key });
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
    const m = { l: 40, r: 10, t: 8, b: 26 };
    const stp = w < 480 ? 20 : 22;
    const amp = stp * 2.4;
    const [d0, d1] = d.domain;
    const x = lin(d0, d1, m.l, w - m.r);
    const grid: number[] = [];
    for (let v = d0; v <= d1; v += 0.25) grid.push(v);
    const dens = d.rows.map((rw) => kde(rw.values, grid, Math.max(0.9, silver(rw.values) * 1.1)));
    const dmax = Math.max(...dens.flat());
    const meds = d.rows.map((rw) => quant(rw.values, 0.5));
    const hot = meds.indexOf(Math.max(...meds));
    const ticksP = k.tickPat('t2', 2, 2);
    d.ticks.forEach((v, i) => k.text(k.bg, x(v), h - 8, `${v}${i === d.ticks.length - 1 ? ` ${d.unit}` : '°'}`, { anchor: 'middle' }));
    d.rows.forEach((rw, i) => {
      const base = m.t + amp + i * stp;
      const dn = dens[i]!;
      const on = i === hot;
      const pts = grid.map((g, j) => [x(g), base - (dn[j]! / dmax) * amp] as const);
      const line = `M${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join('L')}`;
      const area = `${line}L${r2(x(d1))},${r2(base)}L${r2(x(d0))},${r2(base)}Z`;
      const med = meds[i]!;
      const py = base - (dn[grid.findIndex((q) => q >= med)]! / dmax) * amp;
      k.text(k.bg, 0, Math.round(base) + 4, rw.label, { strong: on });
      const mk = k.mark('ridge', {
        title: rw.name,
        rows: [sw(on ? 'acc' : 't3', 'Median high', `${med.toFixed(1)} ${d.unit}`), row('Range', `${rw.values[0]!.toFixed(1)}${NDASH}${rw.values[rw.values.length - 1]!.toFixed(1)} ${d.unit}`), row(d.count, String(rw.values.length))],
      });
      const c: ChartNode[] = [];
      k.line(c, m.l, Math.round(base) + 0.5, w - m.r, Math.round(base) + 0.5, 'grid');
      c.push({ t: 'path', d: area, fill: 'card' });
      if (on) c.push({ t: 'path', d: area, fill: 'acc', fillOpacity: 0.16 });
      else c.push({ t: 'path', d: area, fill: ticksP });
      c.push({ t: 'path', d: line, stroke: on ? 'acc' : 't3', sw: on ? 2 : 1.5 });
      k.line(c, x(med), base, x(med), py, on ? 'dropAcc' : 'drop');
      mk.nodes.push({ t: 'g', grow: 'y', dl: i * 45, children: c });
      if (on) {
        const lab: ChartNode[] = [];
        k.circle(lab, x(med), py, 6, 'acc', { halo: true });
        k.circle(lab, x(med), py, 3, 'acc');
        k.text(lab, x(med) + 9, py - 6, `${med.toFixed(1)} ${d.unit}`, { kind: 'vlab', halo: true });
        k.fg.push({ t: 'g', children: lab, fade: true, dl: 700 });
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
    tg.push({ t: 'path', d: `M${r2(x(0))},${r2(f.y(tr.a))}L${r2(x(x1))},${r2(f.y(tr.a + tr.b * x1))}`, stroke: 't3', sw: 1.5, dash: '4 4' });
    k.text(tg, x(x1) - 2, f.y(tr.a + tr.b * x1) - 8, `Trend · R² ${tr.r2.toFixed(2)}`, { anchor: 'end' });
    k.fg.push({ t: 'g', children: tg, fade: true, dl: 450 });
    const order = d.points.map((p, i) => ({ p, i })).sort((a, b) => a.p.x - b.p.x);
    const pos: { x: number; y: number; r: number; key: string }[] = [];
    order.forEach(({ p, i }) => {
      const cx = x(p.x);
      const cy = f.y(p.y);
      const out = top3.includes(i);
      const ch = d.channels.find((c) => c.key === p.channel)!;
      const rad = out ? 4.5 : p.channel === 'search' ? 3.5 : 3.25;
      const look: ChartTone = p.channel === 'display' ? 't3' : 'ink';
      const m = k.mark(p.channel, {
        title: p.name,
        rows: [sw(out ? 'acc' : look, 'Channel', ch.label), row(d.xName, `${d.xPrefix}${fmtInt(Math.round(p.x))}`), row(d.yName, fmtInt(Math.round(p.y))), row('Cost per sign-up', `$${(p.x / p.y).toFixed(2)}`)],
      });
      m.guide = `M${r2(f.x0)},${r2(cy)}H${r2(cx)}V${r2(f.yb)}`;
      if (out) {
        k.line(k.bg, cx, cy + 8, cx, f.yb, 'dropAcc', { series: p.channel, fade: true, dl: 600 });
        k.circle(k.bg, cx, cy, 8, 'acc', { halo: true, series: p.channel });
      }
      if (out) k.circle(m.nodes, cx, cy, rad, 'acc', { grow: 's', dl: Math.round((cx / w) * 450), outline: 'card' });
      else if (p.channel === 'social') k.circle(m.nodes, cx, cy, rad, 'card', { grow: 's', dl: Math.round((cx / w) * 450), outline: 'ink' });
      else k.circle(m.nodes, cx, cy, rad, look, { grow: 's', dl: Math.round((cx / w) * 450), outline: 'card' });
      if (out) {
        const right = cx + measure(p.name, 12) + 12 < f.x1;
        const g: ChartNode[] = [];
        k.text(g, right ? cx + 10 : cx - 10, cy + (tr.res[i]! > 0 ? -6 : 14), p.name, { anchor: right ? 'start' : 'end', kind: 'cat', halo: true });
        k.fg.push({ t: 'g', children: g, fade: true, dl: 650, series: p.channel });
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
}
const MARKETS: BubbleData['markets'] = ([
  ['Germany', 'DE', 'eu', 3.1, 92, 18.4], ['France', 'FR', 'eu', 2.7, 85, 11.2], ['United Kingdom', 'UK', 'eu', 3.4, 98, 21.6], ['Spain', 'ES', 'eu', 2.2, 71, 5.8], ['Italy', 'IT', 'eu', 2.0, 78, 6.4], ['Netherlands', 'NL', 'eu', 3.6, 104, 7.9], ['Sweden', 'SE', 'eu', 3.3, 112, 4.2],
  ['United States', 'US', 'am', 3.8, 118, 42.5], ['Canada', 'CA', 'am', 3.2, 101, 8.1], ['Brazil', 'BR', 'am', 1.7, 54, 6.9], ['Mexico', 'MX', 'am', 1.9, 61, 4.6],
  ['Japan', 'JP', 'ap', 2.9, 127, 14.8], ['Australia', 'AU', 'ap', 3.0, 108, 9.3], ['India', 'IN', 'ap', 1.4, 33, 5.1], ['Singapore', 'SG', 'ap', 3.5, 124, 3.4],
] as const).map(([name, code, region, x, y, z]) => ({ name, code, region, x, y, z }));
const bubbleR = (w: number) => clamp(w * 0.065, 18, 34);
const bubble: ChartSpec<BubbleData> = {
  id: 'bubble',
  name: 'Bubble',
  use: 'Use it when a third measure, shown as area, changes how two others should be read.',
  accent: 'blue',
  summary: 'Bubble chart of 15 markets: conversion rate against average order value, bubble area is annual revenue. The United States is largest at $42.5M; India and Brazil convert lowest with the smallest orders.',
  height: (w) => Math.round(clamp(w * 0.62, 260, 340)),
  demo: {
    caption: 'Markets by conversion, order value and revenue',
    regions: [{ key: 'eu', label: 'Europe', texture: 'tick' }, { key: 'am', label: 'Americas', texture: 'dot' }, { key: 'ap', label: 'Asia Pacific', texture: 'hatch' }],
    xName: 'Conversion rate',
    yName: 'Avg. order value',
    zName: 'Revenue',
    markets: MARKETS,
  },
  legend: (_v, d, w) => {
    const rmax = bubbleR(w);
    const zmax = Math.max(...d.markets.map((m) => m.z));
    const vals = [5, 20, 40];
    const hgt = rmax * 2 + 2;
    return [
      ...d.regions.map((r) => ({ key: r.key, label: r.label, tone: 't3' as ChartTone, texture: r.texture })),
      {
        label: d.zName,
        tone: 'none' as ChartTone,
        texture: 'text' as const,
        art: art(rmax * 2 + 52, hgt, 'bubble', (kk) => {
          vals.forEach((v) => {
            const rr = Math.sqrt(v / zmax) * rmax;
            kk.bg.push({ t: 'circle', cx: rmax + 1, cy: hgt - 1 - rr, r: rr, fill: 'none', outline: 't3' });
            kk.line(kk.bg, rmax + 1, hgt - 1 - 2 * rr, rmax * 2 + 8, hgt - 1 - 2 * rr, 'drop');
            kk.text(kk.bg, rmax * 2 + 12, hgt - 1 - 2 * rr + 4, `$${v}M`);
          });
        }),
      },
    ];
  },
  table: (d) => ({ caption: d.caption, columns: ['Market', 'Region', d.xName, d.yName, d.zName], rows: d.markets.map((m) => [m.name, d.regions.find((r) => r.key === m.region)!.label, `${m.x.toFixed(1)}%`, `$${m.y}`, `$${m.z}M`]) }),
  build(k, { data: d, h, w }) {
    const rmax = bubbleR(w);
    const f = k.vframe({ max: 150, fmt: (v) => `$${v}`, top: 14, bottom: 26, right: 14, ticks: { lo: 20, hi: 150, t: [20, 80, 140], step: 60 } });
    const x = lin(1, 4.5, f.x0, f.x1);
    k.xLabels([1, 2, 3, 4].map((v) => ({ x: x(v), s: `${v}%` })), h - 8, w);
    const zmax = Math.max(...d.markets.map((m) => m.z));
    const fills: Record<string, ChartMarkFill> = {};
    d.regions.forEach((r) => {
      fills[r.key] = r.texture === 'tick' ? k.tickPat('t3', 1.5, 2.5) : r.texture === 'dot' ? k.dotPat('t3', 4.5, 1.15) : k.hatch('t3', 5, 1.2);
    });
    const top = d.markets.reduce((a, m) => (m.z > a.z ? m : a));
    const ds = d.markets.slice().sort((p, q) => q.z - p.z);
    const pos: { x: number; y: number; r: number; key: string }[] = [];
    ds.forEach((m, i) => {
      const r = Math.sqrt(m.z / zmax) * rmax;
      const cx = clamp(x(m.x), r + 2, w - r - 2);
      const cy = Math.max(f.y(m.y), r + 2);
      const on = m === top;
      const rg = d.regions.find((q) => q.key === m.region)!;
      const mk = k.mark(m.region, {
        title: m.name,
        rows: [sw(on ? 'acc' : fills[m.region]!, 'Region', rg.label), row(d.xName, `${m.x.toFixed(1)}%`), row(d.yName, `$${m.y}`), row(d.zName, `$${m.z.toFixed(1)}M`)],
      });
      const c: ChartNode[] = [];
      c.push({ t: 'circle', cx: r2(cx), cy: r2(cy), r: r2(r), fill: on ? 'acc' : 'card', outline: on ? 'card' : undefined });
      if (!on) c.push({ t: 'circle', cx: r2(cx), cy: r2(cy), r: r2(r - 0.5), fill: fills[m.region]!, outline: 't3' });
      const lbl = m.name.length * 11 * 0.56 + 8 < 2 * r ? m.name : m.code.length * 11 * 0.56 + 6 < 2 * r ? m.code : null;
      if (lbl) k.text(c, cx, cy + 4, lbl, { anchor: 'middle', kind: 'vl', strong: true, halo: !on, ...(on ? { tone: 'card' as ChartTone } : {}) });
      mk.nodes.push({ t: 'g', grow: 's', dl: i * 35, children: c });
      pos.push({ x: cx, y: cy, r, key: m.region });
      if (on) {
        const below = cy + r + 18 < h - 26;
        const g: ChartNode[] = [];
        k.text(g, below ? cx : cx - r - 8, below ? cy + r + 16 : cy + 4, `$${m.z}M`, { anchor: below ? 'middle' : 'end', kind: 'vlab', halo: true });
        k.fg.push({ t: 'g', children: g, fade: true, dl: 650, series: m.region });
      }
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
      return bd > 6 ? -1 : best;
    };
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
const RS = [0.18, 0.36, 0.52, 0.68, 0.84, 1];
const heatGeom = (w: number) => {
  const m = { l: 36, t: 34, b: 22 };
  const cw = (w - m.l) / 24;
  const ch = clamp(cw * 1.4, 22, 34);
  return { m, cw, ch };
};
const heatmap: ChartSpec<HeatmapData> = {
  id: 'heatmap',
  name: 'Heatmap matrix',
  use: 'Use it for a measure across two categorical axes, such as when in the week people show up.',
  accent: 'blue',
  summary: 'Heatmap of sessions by weekday and hour. Weekdays peak around 10:00 and 15:00 with up to about 5,000 sessions an hour; weekends stay low, with a late-morning bump.',
  height: (w, d) => {
    const { m, ch } = heatGeom(w);
    return Math.round(m.t + ch * d.rows.length + m.b);
  },
  demo: heatmapDemo(),
  legend: (_v, d) => {
    const mx = niceMax(Math.max(...d.values.flat()), 6);
    return [
      {
        label: '',
        tone: 'none',
        texture: 'text',
        art: art(132, 28, 'heat', (kk) => {
          RS.forEach((f, i) => kk.circle(kk.bg, 8 + i * 22, 8, Math.max(1.4, 7 * f), i ? 'acc' : 't2'));
          kk.text(kk.bg, 1, 25, '0', { anchor: 'start' });
          kk.text(kk.bg, 8 + 3 * 22, 25, abbr(mx / 2), { anchor: 'middle' });
          kk.text(kk.bg, 8 + 5 * 22, 25, abbr(mx), { anchor: 'middle' });
        }),
      },
      { label: `${d.measure} per hour`, tone: 'none', texture: 'text' },
      ...(d.now ? [{ label: `Now, ${d.now.label}`, tone: 'ink' as const, texture: 'ring' as const }] : []),
    ];
  },
  table: (d) => ({ caption: d.caption, columns: ['Row', ...d.columns], rows: d.rows.map((rw, i) => [rw.name, ...d.values[i]!.map(fmtInt)]) }),
  build(k, { data: d, h, w }) {
    const { m, cw, ch } = heatGeom(w);
    const nR = d.rows.length;
    const nC = d.columns.length;
    const mx = niceMax(Math.max(...d.values.flat()), 6);
    const lvl = (v: number) => Math.min(5, Math.floor((v / mx) * 6));
    const rmax = Math.min(cw, ch) / 2 - 1;
    k.xLabels(Array.from({ length: Math.ceil(nC / 3) }, (_, i) => ({ x: m.l + cw * (i * 3 + 0.5), s: d.columns[i * 3]!.slice(0, 2) })), h - 6, w);
    let pk = { v: -1, ri: 0, c: 0 };
    d.values.forEach((rw, ri) => rw.forEach((v, c) => {
      if (v > pk.v) pk = { v, ri, c };
    }));
    d.rows.forEach((rw, ri) => {
      const y0 = m.t + ri * ch;
      k.text(k.bg, 0, y0 + ch / 2 + 4, rw.label);
      const total = d.values[ri]!.reduce((a, b) => a + b, 0);
      d.values[ri]!.forEach((v, c) => {
        const st = lvl(v);
        const cx = m.l + c * cw + cw / 2;
        const cy = y0 + ch / 2;
        const withIdx: number[] = [];
        for (let a = 0; a < nC; a++) if (a !== c) withIdx.push(ri * nC + a);
        for (let b = 0; b < nR; b++) if (b !== ri) withIdx.push(b * nC + c);
        const mk = k.mark('cell', {
          title: `${rw.name}, ${d.columns[c]}${NDASH}${d.columns[(c + 1) % nC]}`,
          rows: [sw(st ? 'acc' : 't2', d.measure, fmtInt(v)), row('Share of day', `${((v / total) * 100).toFixed(1)}%`)],
        }, [m.l + c * cw, y0, cw, ch]);
        mk.with = withIdx;
        mk.nodes.push({ t: 'circle', cx: r2(cx), cy: r2(cy), r: r2(Math.max(1.4, rmax * RS[st]!)), fill: st ? 'acc' : 't2', fade: true, dl: ri * 70 });
      });
    });
    if (d.now) {
      const nx = m.l + d.now.column * cw + cw / 2;
      const ny = m.t + d.now.row * ch + ch / 2;
      k.fg.push({ t: 'circle', cx: r2(nx), cy: r2(ny), r: r2(rmax + 2.5), fill: 'none', outline: 'ink', fade: true, dl: 700 });
    }
    const px = m.l + pk.c * cw + cw / 2;
    const py = m.t + pk.ri * ch + ch / 2;
    const lab: ChartNode[] = [];
    k.circle(lab, px, py, rmax + 3, 'acc', { halo: true });
    const an = px + 60 > w ? 'end' : px - 60 < 0 ? 'start' : 'middle';
    k.text(lab, px, 12, abbr(pk.v), { anchor: an, kind: 'vlab', suffix: ` peak, ${d.rows[pk.ri]!.label} ${d.columns[pk.c]}` });
    k.line(lab, px, 18, px, py - rmax - 4, 'dropAcc');
    k.fg.push({ t: 'g', children: lab, fade: true, dl: 650 });
    k.columns = nC;
    k.start = pk.ri * nC + pk.c;
  },
};

/* ====================================================================== */
/* Calendar heatmap                                                        */
/* ====================================================================== */
export interface CalendarData {
  caption: string;
  /** What each day counts ("Documents edited"). */
  measure: string;
  /** First day, ISO. Days follow one after another. */
  start: string;
  values: number[];
}
const DAY_MS = 864e5;
function calendarDemo(): CalendarData {
  const r = rng(303);
  const end = Date.UTC(2026, 10, 8);
  const start = end - 364 * DAY_MS;
  const hol = (s: string) => /^(2025-12-2[4-9]|2025-12-3[01]|2026-01-01|2026-04-0[3-6]|2026-08-(1[0-9]|2[0-1])|2026-05-01)$/.test(s);
  const values: number[] = [];
  for (let t = start; t <= end; t += DAY_MS) {
    const dt = new Date(t);
    const dow = (dt.getUTCDay() + 6) % 7;
    const iso = dt.toISOString().slice(0, 10);
    const prog = (t - start) / (end - start);
    let v: number;
    if (dow >= 5) v = r() < 0.45 ? 0 : Math.round(r() * 7);
    else v = Math.round(Math.max(0, (13 + 14 * prog) * (0.7 + 0.6 * r()) + 3 * gauss(r)));
    if (hol(iso)) v = r() < 0.7 ? 0 : Math.round(r() * 4);
    values.push(v);
  }
  return { caption: 'Documents edited per month (daily values in the chart)', measure: 'Documents edited', start: new Date(start).toISOString().slice(0, 10), values };
}
const calDays = (d: CalendarData) => {
  const t0 = Date.parse(`${d.start}T00:00:00Z`);
  return d.values.map((v, i) => {
    const dt = new Date(t0 + i * DAY_MS);
    return { date: dt, dow: (dt.getUTCDay() + 6) % 7, v };
  });
};
const fmtDay = (dt: Date) => `${DOW_S[dt.getUTCDay()]} ${dt.getUTCDate()} ${MON_S[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
const calSteps = (d: CalendarData) => {
  const nz = d.values.filter((v) => v > 0).sort((a, b) => a - b);
  const t = [0.2, 0.45, 0.72, 0.93].map((p) => Math.round(quant(nz, p)));
  return { t, step: (v: number) => (v === 0 ? 0 : v <= t[0]! ? 1 : v <= t[1]! ? 2 : v <= t[2]! ? 3 : v <= t[3]! ? 4 : 5) };
};
const CAL_R = [1, 2, 3, 4, 5, 6];
const CAL_O = [1, 0.4, 0.55, 0.7, 0.85, 1];
const calGeom = (w: number, d: CalendarData) => {
  const days = calDays(d);
  const offset = days[0]!.dow;
  const weeks = Math.ceil((days.length + offset) / 7);
  const m = { l: 30, t: 20, b: 6 };
  const gap = 3;
  const cs = clamp(Math.floor((w - m.l) / weeks) - gap, 10, 18);
  return { days, offset, weeks, m, gap, cs, pitch: cs + gap, width: Math.max(w, Math.ceil(m.l + weeks * (cs + gap) + 4)) };
};
const calendar: ChartSpec<CalendarData> = {
  id: 'calendar',
  name: 'Calendar heatmap',
  use: 'Use it for a daily measure over a year, where weekly rhythm and quiet stretches matter.',
  accent: 'blue',
  summary: 'Calendar heatmap of documents edited per day from 9 November 2025 to 8 November 2026. Weekdays are busy and grow through the year; weekends, the Christmas break, Easter and mid-August are quiet.',
  minWidth: (d) => {
    const g = calGeom(0, d);
    return Math.ceil(g.m.l + g.weeks * 13 + 4);
  },
  height: (w, d) => {
    const g = calGeom(w, d);
    return g.m.t + 7 * g.pitch + g.m.b;
  },
  demo: calendarDemo(),
  legend: (_v, d) => {
    const { t } = calSteps(d);
    const last = calDays(d)[d.values.length - 1]!;
    return [
      {
        label: '',
        tone: 'none',
        texture: 'text',
        art: art(160, 14, 'cal', (kk) => {
          kk.text(kk.bg, 0, 11, 'Less', { anchor: 'start' });
          CAL_R.forEach((rr, i) => kk.bg.push({ t: 'circle', cx: 40 + i * 16, cy: 7, r: rr, fill: i ? 'acc' : 't2', fillOpacity: CAL_O[i] }));
          kk.text(kk.bg, 40 + 6 * 16 + 4, 11, 'More', { anchor: 'start' });
        }),
      },
      { label: `${d.measure} per day: 0, 1${NDASH}${t[0]}, ${t[0]! + 1}${NDASH}${t[1]}, ${t[1]! + 1}${NDASH}${t[2]}, ${t[2]! + 1}${NDASH}${t[3]}, ${t[3]! + 1}+`, tone: 'none', texture: 'text' },
      {
        label: `Today, ${fmtDay(last.date)}: ${last.v} edits`,
        tone: 'none',
        texture: 'text',
        art: art(14, 14, 'today', (kk) => {
          kk.circle(kk.bg, 7, 7, 7, 'acc', { halo: true });
          kk.circle(kk.bg, 7, 7, 4, 'acc');
        }),
      },
    ];
  },
  table: (d) => {
    const mm = new Map<string, number>();
    calDays(d).forEach((x) => {
      const key = `${MON_L[x.date.getUTCMonth()]} ${x.date.getUTCFullYear()}`;
      mm.set(key, (mm.get(key) ?? 0) + x.v);
    });
    return { caption: d.caption, columns: ['Month', 'Total'], rows: [...mm.entries()].map(([a, b]) => [a, fmtInt(b)]) };
  },
  build(k, { data: d, w }) {
    const g = calGeom(w, d);
    const { days, offset, m, cs, pitch } = g;
    const { step } = calSteps(d);
    const rk = Math.min(1, cs / 14);
    [[0, 'Mon'], [2, 'Wed'], [4, 'Fri']].forEach(([di, t]) => k.text(k.bg, 0, m.t + (di as number) * pitch + cs / 2 + 4, t as string));
    let lastX = -1e9;
    days.forEach((x, i) => {
      const wk = Math.floor((i + offset) / 7);
      const x0 = m.l + wk * pitch;
      const y0 = m.t + x.dow * g.pitch;
      if ((x.date.getUTCDate() <= 7 && x.dow === 0) || i === 0) {
        if (x0 - lastX > 30) {
          k.text(k.bg, x0, m.t - 8, MON_S[x.date.getUTCMonth()]!);
          lastX = x0;
        }
      }
      const st = step(x.v);
      const today = i === days.length - 1;
      const mk = k.mark('day', { title: fmtDay(x.date) + (today ? ' (today)' : ''), rows: [sw(st ? 'acc' : 't2', d.measure, String(x.v))] }, [x0, y0, cs, cs]);
      const cx = x0 + cs / 2;
      const cy = y0 + cs / 2;
      const rr = st ? Math.max(1.5, CAL_R[st]! * rk) : 1;
      if (today) k.circle(mk.nodes, cx, cy, Math.max(rr, 3) + 3, 'acc', { halo: true });
      mk.nodes.push({ t: 'circle', cx: r2(cx), cy: r2(cy), r: r2(rr), fill: st ? 'acc' : 't2', fillOpacity: st ? CAL_O[st] : undefined, fade: true, dl: Math.round(wk * 11) });
    });
    const n = days.length;
    k.nav = (key, i) => {
      const dlt = ({ ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 } as Record<string, number>)[key];
      if (dlt == null) return null;
      const nx = i + dlt;
      return nx < 0 || nx >= n ? i : nx;
    };
    k.start = n - 1;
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
    {
      label: '',
      tone: 'none',
      texture: 'text',
      art: art(158, 36, 'corr', (kk) => {
        const hp = kk.hatch('acc', 5, 1.4, 0.07);
        ([[-1, 10], [-0.5, 6], [0, 1.5], [0.5, 6], [1, 10]] as const).forEach(([v, r], i) => {
          const cx = 12 + i * 31;
          if (v < 0) kk.bg.push({ t: 'circle', cx, cy: 11, r, fill: hp, outline: 'acc' });
          else kk.circle(kk.bg, cx, 11, r, v ? 'acc' : 't2');
          kk.text(kk.bg, cx, 33, v === 0 ? '0' : `${v < 0 ? MINUS : '+'}${Math.abs(v)}`, { anchor: 'middle' });
        });
      }),
    },
    { label: 'Hatched = negative, solid = positive; size = strength', tone: 'none', texture: 'text' },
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
    const hp = k.hatch('acc', 5, 1.4, 0.07);
    const cells: { row: number; col: number }[] = [];
    for (let i = 0; i < n; i++) {
      const y0 = 2 + i * cs;
      k.text(k.bg, i * cs + 8, y0 + cs / 2 + 4, d.labels[i]!, { kind: 'cat' });
      for (let j = 0; j < i; j++) {
        const v = d.lower[i]![j]!;
        const a = Math.abs(v);
        const x0 = j * cs;
        const cx = x0 + cs / 2;
        const cy = y0 + cs / 2;
        const mk = k.mark('cell', { title: `${d.labels[i]} × ${d.labels[j]}`, rows: [sw(a <= 0.1 ? 't2' : 'acc', 'Correlation', minus(v)), row('Reading', strength(v))] }, [x0, y0, cs, cs]);
        cells.push({ row: i, col: j });
        mk.nodes.push({ t: 'rect', x: cx - 0.5, y: cy - 0.5, w: 1, h: 1, fill: 't2' });
        const r = a <= 0.1 ? 2 : Math.max(3, rmax * a);
        if (a <= 0.1) mk.nodes.push({ t: 'circle', cx, cy, r, fill: 't2', fade: true, dl: i * 70 });
        else if (v > 0) mk.nodes.push({ t: 'circle', cx, cy, r, fill: 'acc', fade: true, dl: i * 70 });
        else mk.nodes.push({ t: 'circle', cx, cy, r: r - 0.6, fill: hp, outline: 'acc', fade: true, dl: i * 70 });
        if (r >= 13) k.text(mk.nodes, cx, cy + 4, minus(v), { anchor: 'middle', kind: 'vl', strong: true, halo: v < 0, ...(v > 0 ? { tone: 'card' as ChartTone } : {}) });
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
    const R = Math.min(h / 2 - 26, w / 2 - 64);
    const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i: number, v: number): [number, number] => [r2(cx + Math.cos(ang(i)) * R * (v / d.max)), r2(cy + Math.sin(ang(i)) * R * (v / d.max))];
    [2, 4, 6, 8, 10].forEach((v) => k.bg.push({ t: 'path', d: `M${d.criteria.map((_c, i) => pt(i, v).join(',')).join('L')}Z`, stroke: v === d.max ? 't3' : 't2', sw: 1, dash: '1 3' }));
    d.criteria.forEach((c, i) => {
      const [x1, y1] = pt(i, d.max);
      k.line(k.bg, cx, cy, x1, y1, 'plain', { stroke: 't1', sw: 1 });
      const [lx, ly] = pt(i, d.max * 1.14);
      const co = Math.cos(ang(i));
      k.text(k.bg, lx, ly + 4, c, { kind: 'cat', anchor: co > 0.3 ? 'start' : co < -0.3 ? 'end' : 'middle' });
    });
    [5, 10].forEach((v) => k.text(k.bg, cx + 4, cy - R * (v / d.max) + 11, String(v)));
    const dash: Record<number, string | undefined> = { 0: undefined, 1: '5 3', 2: '0 4.5' };
    const fills: ChartMarkFill[] = [];
    fills[1] = k.hatch('purple', 6, 1.2, undefined, { op: 0.6 });
    fills[2] = k.dotPat('orange', 5, 1.1, { op: 0.7 });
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
          if (variant === 'filled') mk.nodes.push({ t: 'path', d: path, fill: si === 0 ? 'acc' : fills[si]!, fillOpacity: si === 0 ? 0.16 : undefined, fade: true, dl: si * 120 });
          mk.nodes.push({ t: 'path', d: path, stroke: s.tone, sw: si === 0 ? 2 : 1.75, dash: dash[si], fade: true, dl: si * 120 });
        }
        if (si === 0) mk.nodes.push({ t: 'circle', cx: px, cy: py, r: 3.5, fill: s.tone, outline: 'card', fade: true, dl: si * 120 });
        else mk.nodes.push({ t: 'circle', cx: px, cy: py, r: 3, fill: 'card', outline: s.tone, fade: true, dl: si * 120 });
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
    const m = { l: 44, r: 44, t: 34, b: 16 };
    const nD = d.dims.length;
    const ax = (i: number) => m.l + (i * (w - m.l - m.r)) / (nD - 1);
    const top = m.t;
    const bot = h - m.b;
    const ah = bot - top;
    const frac = (dm: ParallelData['dims'][number], v: number) => clamp(dm.log ? (Math.log(v) - Math.log(dm.domain[0])) / (Math.log(dm.domain[1]) - Math.log(dm.domain[0])) : (v - dm.domain[0]) / (dm.domain[1] - dm.domain[0]), 0, 1);
    const py = (dm: ParallelData['dims'][number], v: number) => bot - frac(dm, v) * ah;
    d.dims.forEach((dm, i) => {
      const x = Math.round(ax(i)) + 0.5;
      k.text(k.bg, x, 14, dm.label, { anchor: 'middle', kind: 'cat', strong: true });
      for (let yy = top; yy <= bot + 0.1; yy += 5) k.line(k.bg, x - 3, yy, x + 3, yy, 'plain', { stroke: 't1', sw: 1 });
      dm.ticks.forEach((t) => {
        const y = py(dm, t);
        k.line(k.bg, x - 5, y, x + 5, y, 'plain', { stroke: 't3', sw: 1.5 });
        k.text(k.fg, x - 9, y + 4, fmtDim(dm.format, t), { anchor: 'end', halo: true });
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
      mk.nodes.push({ t: 'path', d: path, stroke: 'none', sw: 8 });
      mk.nodes.push({ t: 'path', d: path, stroke: ok ? g.tone : 't1', sw: a.group === 'ent' ? 1.5 : 1.25, draw: true, dl: Math.round(i * 8) });
    });
    d.dims.forEach((_dm, i) => {
      const f = filters[String(i)];
      if (!f) return;
      const x = ax(i);
      const y0 = bot - f[1] * ah;
      const hh = Math.max(1, (f[1] - f[0]) * ah);
      const hp = k.hatch('acc', 5, 1.2, 0.07);
      k.bar(k.fg, x - 8, y0, x + 8, y0 + hh, 'a', hp, { r: 4 });
      k.fg.push({ t: 'path', d: barPath(x - 8, y0, x + 8, y0 + hh, 'a', 4), stroke: 'acc', sw: 1 });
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
  calendar,
  correlation,
  radar,
  parallel,
} as const;
