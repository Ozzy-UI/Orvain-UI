import type { ChartKit } from './kit';
import { fmtInt, fmtK, fmtTrim, measure } from './kit';
import type { ChartSpec } from './spec';
import type { ChartLegendEntry, ChartMarkFill, ChartTipRow, ChartTone } from './scene';

/**
 * Part to whole: pie and donut, gauge, radial bar, activity rings, treemap,
 * sunburst, waffle, funnel, mosaic, polar area, icicle and the stacked
 * progress bar. Same engine as the other groups: textures, one accent, a value
 * card per mark, a keyboard model and a hidden table.
 */

/* ---------- helpers ---------- */
const TAU = Math.PI * 2;
const r2 = (v: number) => Math.round(v * 100) / 100;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (v: number, d = 0) => `${(v * 100).toFixed(d).replace(/\.0+$/, '')}%`;
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const sw = (swatch: ChartMarkFill, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const money = (v: number, pre = '') => (Math.abs(v) >= 1e9 ? `${pre}${fmtTrim((v / 1e9).toFixed(1))}B` : pre + fmtK(v));
const pt = (cx: number, cy: number, r: number, a: number): [number, number] => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
const f = (p: readonly [number, number]) => `${r2(p[0])},${r2(p[1])}`;

/** Points of an arc as line segments, so a path holds only coordinate pairs. */
function arcPts(cx: number, cy: number, r: number, a0: number, a1: number): [number, number][] {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.05));
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) out.push(pt(cx, cy, r, a0 + ((a1 - a0) * i) / n));
  return out;
}
/** An open arc line. */
function arcLine(cx: number, cy: number, r: number, a0: number, a1: number): string {
  return arcPts(cx, cy, r, a0, a1).map((p, i) => `${i ? 'L' : 'M'}${f(p)}`).join('');
}
/** An annular sector (a pie slice when `r0` is 0). */
function sector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  if (a1 - a0 < 1e-4) a1 = a0 + 1e-4;
  const outer = arcPts(cx, cy, r1, a0, a1);
  let d = `M${f(outer[0]!)}${outer.slice(1).map((p) => `L${f(p)}`).join('')}`;
  if (r0 > 0.5) d += arcPts(cx, cy, r0, a1, a0).map((p) => `L${f(p)}`).join('');
  else d += `L${r2(cx)},${r2(cy)}`;
  return `${d}Z`;
}
/** An annular sector with round ends, centred on radius `rm`, `t` thick. */
function roundSector(cx: number, cy: number, rm: number, t: number, a0: number, a1: number): string {
  if (a1 - a0 < 1e-4) a1 = a0 + 1e-4;
  const c = t / 2;
  const cap = (a: number, dir: 1 | -1): [number, number][] => {
    const [px, py] = pt(cx, cy, rm, a);
    const ux = Math.sin(a);
    const uy = -Math.cos(a);
    const tx = Math.cos(a) * dir;
    const ty = Math.sin(a) * dir;
    const out: [number, number][] = [];
    for (let j = 1; j < 8; j++) {
      const phi = (Math.PI * j) / 8;
      out.push([px + c * (Math.cos(phi) * ux + Math.sin(phi) * tx), py + c * (Math.cos(phi) * uy + Math.sin(phi) * ty)]);
    }
    return out;
  };
  const outer = arcPts(cx, cy, rm + c, a0, a1);
  const inner = arcPts(cx, cy, rm - c, a1, a0);
  const pts = [...outer, ...cap(a1, 1), ...inner, ...cap(a0, -1).reverse()];
  return `M${f(pts[0]!)}${pts.slice(1).map((p) => `L${f(p)}`).join('')}Z`;
}

/** The text tone that reads on a fill, or a haloed `text` where no tone is certain in both themes. */
function onFill(t: ChartTone): { tone: ChartTone; halo: boolean } {
  if (t === 'acc') return { tone: 'onAcc', halo: false };
  if (t === 'purple') return { tone: 'onPurple', halo: false };
  if (t === 's1' || t === 's2' || t === 's3' || t === 's4' || t === 's5' || t === 's6') return { tone: `o${t.slice(1)}` as ChartTone, halo: false };
  if (t === 'n1') return { tone: 'onN1', halo: false };
  if (t === 'acct' || t === 'n2' || t === 'n3' || t === 'n4') return { tone: 'text', halo: false };
  return { tone: 'text', halo: true };
}

const GROUP_TONES: ChartTone[] = ['acc', 'purple', 'orange', 'green'];
const SERIES_TONES: ChartTone[] = ['acc', 'purple', 'orange', 'green', 'blue2', 'grey'];

const entries = (items: { key: string; label: string; tone: ChartTone; texture?: ChartLegendEntry['texture'] }[]): ChartLegendEntry[] =>
  items.map((i) => ({ key: i.key, label: i.label, tone: i.tone, texture: i.texture ?? 'solid' }));

/* ====================================================================
 * Pie and donut
 * ==================================================================== */
export interface PieData {
  caption: string;
  /** What the values count ("Sessions"). */
  measure: string;
  /** Text under the total in the donut. */
  centre: string;
  /** The big figure in the middle (default: the total); with it the text under is the slice's name. */
  centreValue?: string | undefined;
  /** Show each slice's share inside it (default true). */
  labels?: boolean | undefined;
  /** Slices, largest first. A `hatch` slice is the catch-all "other". */
  items: { label: string; value: number; tone: ChartTone; hatch?: boolean; /** Fill with the ink colour at this opacity (0 to 1) instead of the tone. */ shade?: number }[];
}
export const pie: ChartSpec<PieData> = {
  id: 'pie',
  name: 'Pie / donut',
  use: 'Use it for a share of one total across six parts or fewer.',
  accent: 'blue',
  variants: [['donut', 'Donut'], ['pie', 'Pie']],
  summary: 'Website sessions by traffic source, last 30 days. Organic search is the largest share at 39%.',
  height: (w) => Math.round(clamp(w * 0.8, 240, 300)),
  legend: (_v, d) => entries(d.items.map((i) => ({ key: i.label, label: i.label, tone: i.hatch ? 't3' : i.tone, texture: i.hatch ? 'hatch' : 'solid' }))),
  demo: {
    caption: 'Website sessions by source',
    measure: 'Sessions',
    centre: 'Sessions, all sources',
    items: [['Organic search', 48200, 'acc'], ['Direct', 31500, 'n1'], ['Paid social', 18900, 'n2'], ['Email', 12400, 'n3'], ['Referral', 8700, 'n4'], ['Other', 4100, 'n4']].map(([label, value, tone], i) => ({ label: label as string, value: value as number, tone: tone as ChartTone, hatch: i === 5 })),
  },
  table: (d) => {
    const tot = sum(d.items.map((i) => i.value));
    return { caption: d.caption, columns: ['Source', d.measure, 'Share'], rows: d.items.map((i) => [i.label, fmtInt(i.value), pct(i.value / tot, 1)]) };
  },
  build(k, { data: d, w, h, variant }) {
    const tot = sum(d.items.map((i) => i.value));
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 4;
    const ri = variant === 'pie' ? 0 : R * 0.62;
    const hat = k.hatch('t3', 5, 1.2, 0);
    let acc = 0;
    d.items.forEach((s, i) => {
      const a0 = (acc / tot) * TAU;
      const a1 = ((acc + s.value) / tot) * TAU;
      acc += s.value;
      const fill: ChartMarkFill = s.hatch ? hat : s.shade != null ? 'ink' : s.tone;
      const m = k.mark(s.label, { title: s.label, rows: [sw(s.hatch ? 't3' : s.tone, d.measure, fmtInt(s.value)), row('Share', pct(s.value / tot, 1))] });
      m.nodes.push({ t: 'path', d: sector(cx, cy, ri, R, a0, a1), fill, ...(s.shade != null && !s.hatch ? { fillOpacity: s.shade } : {}), ring: true, fade: true, dl: i * 60 });
      const share = s.value / tot;
      const rm = ri > 1 ? (ri + R) / 2 : R * 0.64;
      const label = pct(share);
      if (d.labels !== false && !s.hatch && share >= 0.07 && R - ri >= 26 && (a1 - a0) * rm > measure(label, 12, 600) + 8) {
        const [x, y] = pt(cx, cy, rm, (a0 + a1) / 2);
        const on = onFill(s.tone);
        k.text(m.nodes, x, y + 4, label, { anchor: 'middle', kind: 'vl', tone: on.tone, halo: on.halo, fade: true, dl: 500 });
      }
    });
    if (ri > 0) {
      k.text(k.fg, cx, cy + (R > 80 ? 2 : -2), d.centreValue ?? fmtK(tot), { anchor: 'middle', kind: R > 80 ? 'big' : 'vlab' });
      k.text(k.fg, cx, cy + (R > 80 ? 22 : 14), d.centre, { anchor: 'middle' });
    }
    k.start = 0;
  },
};

/* ====================================================================
 * Semi-donut gauge
 * ==================================================================== */
export interface GaugeData {
  caption: string;
  prefix: string;
  /** What the value is ("Booked"). */
  measure: string;
  value: number;
  max: number;
  target: number;
  targetLabel: string;
  /** Text under the percentage ("booked"). */
  of: string;
}
export const gauge: ChartSpec<GaugeData> = {
  id: 'gauge',
  name: 'Semi-donut gauge',
  use: 'Use it for one value against a fixed range, with a target to beat.',
  accent: 'blue',
  summary: 'Quarterly bookings: $1.42M of a $2M quota, 71%. The target for this point in the quarter is $1.6M.',
  height: (w) => Math.round(clamp(w * 0.62, 190, 240)),
  legend: () => [],
  demo: { caption: 'Quarterly bookings against quota', prefix: '$', measure: 'Booked', value: 1.42e6, max: 2e6, target: 1.6e6, targetLabel: 'Target to date', of: 'booked' },
  table: (d) => ({ caption: d.caption, columns: ['Measure', 'Value'], rows: [[d.measure, money(d.value, d.prefix)], [d.targetLabel, money(d.target, d.prefix)], ['Quota', money(d.max, d.prefix)]] }),
  build(k, { data: d, w, h }) {
    const R = Math.min(w / 2 - 16, h - 64);
    const cx = w / 2;
    const cy = 16 + R + 8;
    const t = clamp(R * 0.17, 14, 30);
    const rm = R - t / 2;
    const A0 = -Math.PI / 2;
    const span = Math.PI;
    const fr = d.value / d.max;
    const gapA = (t / 2 + 4) / rm;
    const hs = A0 + span * fr + gapA;
    const m0 = k.mark('value', { title: `${d.measure} this quarter`, rows: [sw('acc', d.measure, money(d.value, d.prefix)), row('Of quota', pct(fr)), row('Left to quota', money(d.max - d.value, d.prefix))] });
    if (hs < A0 + span) k.bg.push({ t: 'path', d: sector(cx, cy, R - t, R, hs, A0 + span), fill: k.hatch('acc', 6, 1.6, 0.07), fade: true, dl: 300 });
    m0.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t, A0, A0 + span * fr), fill: 'acc', fade: true });
    const at = A0 + span * (d.target / d.max);
    const [x1, y1] = pt(cx, cy, R - t - 5, at);
    const [x2, y2] = pt(cx, cy, R + 5, at);
    const m1 = k.mark('target', { title: d.targetLabel, rows: [sw('ink', 'Target', money(d.target, d.prefix)), row('Gap', `−${money(d.target - d.value, d.prefix)}`)] });
    m1.nodes.push({ t: 'line', x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), kind: 'plain', stroke: 'ink', sw: 2, fade: true, dl: 500 });
    k.circle(m1.nodes, x1, y1, 3.5, 'ink', { });
    k.circle(m1.nodes, x2, y2, 3.5, 'ink', { });
    m1.nodes.push({ t: 'line', x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), kind: 'plain', stroke: 'none', sw: 14 });
    const [lx, ly] = pt(cx, cy, R + 14, at);
    const tl = `Target ${money(d.target, d.prefix)}`;
    if (lx + measure(tl, 11) > w - 2) k.text(k.fg, w - 2, ly - 4, tl, { anchor: 'end' });
    else k.text(k.fg, lx, ly - 4, tl, {});
    k.text(k.fg, cx, cy - R * 0.2, pct(fr), { anchor: 'middle', kind: R > 80 ? 'big' : 'vlab' });
    k.text(k.fg, cx, cy + 2, `${money(d.value, d.prefix)} of ${money(d.max, d.prefix)} ${d.of}`, { anchor: 'middle' });
    k.text(k.fg, cx - rm, cy + t / 2 + 14, `${d.prefix}0`, { anchor: 'middle' });
    k.text(k.fg, cx + rm, cy + t / 2 + 14, money(d.max, d.prefix), { anchor: 'middle' });
    k.start = 0;
  },
};

/* ====================================================================
 * Radial bar
 * ==================================================================== */
export interface RadialBarData {
  caption: string;
  unit: string;
  /** What a full track stands for. */
  scale: number;
  items: { label: string; value: number }[];
}
const radialBar: ChartSpec<RadialBarData> = {
  id: 'radial-bar',
  name: 'Radial bar',
  use: 'Use it for a few category totals where a compact round shape fits the layout.',
  accent: 'blue',
  summary: 'Cloud storage by file type out of a 500 GB scale. Video uses the most at 412 GB.',
  height: (w) => Math.round(clamp(w * 0.8, 240, 300)),
  demo: { caption: 'Cloud storage by file type', unit: 'GB', scale: 500, items: [['Video', 412], ['Photos', 268], ['Documents', 141], ['Backups', 96]].map(([label, value]) => ({ label: label as string, value: value as number })) },
  table: (d) => ({ caption: d.caption, columns: ['File type', 'Used'], rows: d.items.map((i) => [i.label, `${i.value} ${d.unit}`]) }),
  build(k, { data: d, w, h }) {
    const n = d.items.length;
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 4;
    const inner = R * 0.3;
    const gap = 6;
    const bw = (R - inner - gap * (n - 1)) / n;
    const span = TAU * 0.75;
    const total = sum(d.items.map((i) => i.value));
    d.items.forEach((s, i) => {
      const rm = R - bw / 2 - i * (bw + gap);
      const m = k.mark(s.label, { title: s.label, rows: [sw('acc', 'Used', `${s.value} ${d.unit}`), row('Of all files', pct(s.value / total))] });
      m.nodes.push({ t: 'path', d: sector(cx, cy, rm - bw / 2, rm + bw / 2, 0, span), fill: 'card', fillOpacity: 0 });
      m.nodes.push({ t: 'path', d: arcLine(cx, cy, rm, 0, span), stroke: 't1', sw: r2(bw * 0.72), dash: '2 3', cap: 'butt' });
      m.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, bw, 0, span * (s.value / d.scale)), fill: 'acc', fade: true, dl: i * 100 });
      const fs = bw < 16 ? 11 : 12;
      const room = cx - bw / 2 - 10;
      const long = `${s.label} · ${s.value} ${d.unit}`;
      const text = measure(long, fs) * 1.1 < room ? long : measure(s.label, fs) * 1.1 < room ? s.label : '';
      if (text) k.text(m.nodes, cx - bw / 2 - 6, cy - rm + 4, text, { anchor: 'end', kind: 'cat' });
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Activity rings
 * ==================================================================== */
export interface RingsData {
  caption: string;
  items: { label: string; value: number; goal: number; unit: string }[];
}
const activityRings: ChartSpec<RingsData> = {
  id: 'activity-rings',
  name: 'Activity rings',
  use: 'Use it for progress toward several daily goals at once, including going past them.',
  accent: 'blue',
  summary: 'Today: Move 420 of 600 kcal (70%), Exercise 38 of 30 minutes (127%), Stand 9 of 12 hours (75%).',
  height: (w) => Math.round(clamp(w * 0.8, 240, 300)),
  demo: { caption: 'Daily activity goals', items: [['Move', 420, 600, 'kcal'], ['Exercise', 38, 30, 'min'], ['Stand', 9, 12, 'h']].map(([label, value, goal, unit]) => ({ label: label as string, value: value as number, goal: goal as number, unit: unit as string })) },
  table: (d) => ({ caption: d.caption, columns: ['Ring', 'Today', 'Goal', 'Progress'], rows: d.items.map((i) => [i.label, `${i.value} ${i.unit}`, `${i.goal} ${i.unit}`, pct(i.value / i.goal)]) }),
  build(k, { data: d, w, h }) {
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 4;
    const t = clamp(R * 0.19, 14, 34);
    const gap = 4;
    d.items.forEach((s, i) => {
      const rm = R - t / 2 - i * (t + gap);
      const fr = s.value / s.goal;
      const rows: ChartTipRow[] = [sw('acc', 'Today', `${s.value} ${s.unit}`), row('Goal', `${s.goal} ${s.unit}`)];
      if (fr > 1) rows.push(sw('accd', 'Past goal', `${s.value - s.goal} ${s.unit}`));
      rows.push(row('Progress', pct(fr)));
      const m = k.mark(s.label, { title: s.label, rows });
      m.nodes.push({ t: 'path', d: sector(cx, cy, rm - t / 2, rm + t / 2, 0, TAU - 1e-3), fill: 'card', fillOpacity: 0 });
      m.nodes.push({ t: 'path', d: arcLine(cx, cy, rm, 0, TAU - 1e-3), stroke: 't1', sw: r2(t * 0.72), dash: '2 3', cap: 'butt' });
      if (fr <= 1) m.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t, 0, TAU * fr), fill: 'acc', fade: true, dl: i * 120 });
      else {
        // the first lap in the accent; the part past the goal in a deeper step, set off by a surface ring
        m.nodes.push({ t: 'path', d: sector(cx, cy, rm - t / 2, rm + t / 2, 0, TAU - 1e-3), fill: 'acc', fade: true, dl: i * 120 });
        const e = TAU * Math.min(fr - 1, 0.98);
        m.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t + 4, 0, e), fill: 'card', fade: true, dl: i * 120 + 200 });
        m.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t, 0, e), fill: 'accd', fade: true, dl: i * 120 + 200 });
      }
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Hierarchy helpers: treemap, sunburst, icicle
 * ==================================================================== */
export interface PartsNode {
  name: string;
  value?: number;
  children?: PartsNode[];
}
interface PNode {
  n: PartsNode;
  uid: number;
  depth: number;
  parent: PNode | null;
  kids: PNode[];
  value: number;
  x0: number;
  x1: number;
  /** Index of the depth-1 ancestor (the colour group); -1 for the root. */
  top: number;
}
function partition(root: PartsNode): PNode[] {
  const list: PNode[] = [];
  const walk = (n: PartsNode, depth: number, parent: PNode | null): PNode => {
    const p: PNode = { n, uid: list.length, depth, parent, kids: [], value: 0, x0: 0, x1: 0, top: -1 };
    list.push(p);
    p.kids = (n.children ?? []).map((c) => walk(c, depth + 1, p));
    p.value = n.children ? sum(p.kids.map((c) => c.value)) : (n.value ?? 0);
    return p;
  };
  const top = walk(root, 0, null);
  const place = (p: PNode, x0: number) => {
    p.x0 = x0;
    p.x1 = x0 + p.value / top.value;
    let x = x0;
    p.kids.forEach((c) => {
      place(c, x);
      x = c.x1;
    });
  };
  place(top, 0);
  list.forEach((p) => {
    let t = p;
    while (t.depth > 1 && t.parent) t = t.parent;
    p.top = p.depth ? top.kids.indexOf(t) : -1;
  });
  return list;
}
/** The node a hierarchy chart is zoomed to: the last `z:` key in the folded set that names a node with children. */
function zoomOf(list: PNode[], folded: ReadonlySet<string>): PNode {
  let at = list[0]!;
  for (const key of folded) {
    if (!key.startsWith('z:')) continue;
    const n = list[Number(key.slice(2))];
    if (n && n.kids.length) at = n;
  }
  return at;
}
const zkey = (n: PNode) => `z:${n.uid}`;
const trail = (z: PNode) => {
  const out: string[] = [];
  for (let n: PNode | null = z; n; n = n.parent) out.unshift(n.n.name);
  return out;
};
const outline = (list: PNode[], indent = 1) => list.filter((n) => n.depth).map((n) => ({ n, pad: '  '.repeat(n.depth - indent) }));

/* ---------- treemap ---------- */
export interface TreemapData {
  caption: string;
  /** What a cell measures ("Monthly spend"). */
  measure: string;
  prefix: string;
  /** Per-period suffix on a value ("/mo"). */
  per: string;
  rootLabel: string;
  groups: { label: string; items: { label: string; value: number }[] }[];
}
type Rect4 = [number, number, number, number];
/** Squarified layout: the rectangle of each value inside x, y, w, h. */
function squarify(vals: readonly number[], x: number, y: number, w: number, h: number): Rect4[] {
  const out: Rect4[] = vals.map(() => [x, y, 0, 0]);
  const tot = sum(vals);
  if (tot <= 0 || w <= 0 || h <= 0) return out;
  const idx = vals.map((_, i) => i).sort((a, b) => vals[b]! - vals[a]!);
  const sc = (w * h) / tot;
  const rest = idx.map((i) => ({ i, a: vals[i]! * sc }));
  let rowItems: { i: number; a: number }[] = [];
  const worst = (r: { a: number }[], s: number) => {
    const t = sum(r.map((o) => o.a));
    if (!t) return Infinity;
    const mx = Math.max(...r.map((o) => o.a));
    const mn = Math.min(...r.map((o) => o.a));
    return Math.max((s * s * mx) / (t * t), (t * t) / (s * s * mn));
  };
  const lay = (r: { i: number; a: number }[]) => {
    const t = sum(r.map((o) => o.a));
    if (w >= h) {
      const cw = t / h;
      let yy = y;
      r.forEach((o) => {
        const hh = o.a / cw;
        out[o.i] = [x, yy, cw, hh];
        yy += hh;
      });
      x += cw;
      w -= cw;
    } else {
      const rh = t / w;
      let xx = x;
      r.forEach((o) => {
        const ww = o.a / rh;
        out[o.i] = [xx, y, ww, rh];
        xx += ww;
      });
      y += rh;
      h -= rh;
    }
  };
  while (rest.length) {
    const s = Math.min(w, h);
    const nx = rest[0]!;
    if (!rowItems.length || worst([...rowItems, nx], s) <= worst(rowItems, s)) {
      rowItems.push(nx);
      rest.shift();
    } else {
      lay(rowItems);
      rowItems = [];
    }
  }
  if (rowItems.length) lay(rowItems);
  return out;
}
const TREE_TONES: ChartTone[] = ['s6', 's5', 's4', 's3'];

export const treemap: ChartSpec<TreemapData> = {
  id: 'treemap',
  name: 'Treemap',
  use: 'Use it for a large two-level breakdown where size matters more than exact values. Select a cell to open its group.',
  accent: 'blue',
  summary: 'Monthly cloud spend by service, $1.08M in total. Compute is the largest group at $364k; virtual machines are the largest single service.',
  height: (w) => Math.round(clamp(w * 0.62, 260, 340)),
  legend: (_v, d) => entries(d.groups.map((g, i) => ({ key: g.label, label: g.label, tone: TREE_TONES[i % 4]! }))),
  demo: {
    caption: 'Monthly cloud spend by service',
    measure: 'Monthly spend',
    prefix: '$',
    per: '/mo',
    rootLabel: 'All services',
    groups: [
      ['Compute', [['Virtual machines', 182000], ['Kubernetes', 96000], ['Serverless', 41000], ['Batch jobs', 18000], ['GPU instances', 27000]]],
      ['Storage', [['Object storage', 88000], ['Block storage', 52000], ['Backups', 23000], ['Archive', 9000]]],
      ['Data', [['Warehouse', 74000], ['Managed Postgres', 46000], ['Cache', 21000], ['Streaming', 17000]]],
      ['Network', [['CDN', 38000], ['Egress', 29000], ['Load balancers', 14000], ['DNS', 3000]]],
    ].map(([label, items]) => ({ label: label as string, items: (items as [string, number][]).map(([l, v]) => ({ label: l, value: v })) })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Group', 'Service', d.measure], rows: d.groups.flatMap((g) => g.items.map((i) => [g.label, i.label, `${d.prefix}${fmtInt(i.value)}`])) }),
  build(k, { data: d, w, h, folded }) {
    const gv = d.groups.map((g) => sum(g.items.map((i) => i.value)));
    const tot = sum(gv);
    let zoom = -1;
    for (const key of folded) if (key.startsWith('z:') && d.groups[Number(key.slice(2))]) zoom = Number(key.slice(2));
    const cells: { g: number; j: number; r: Rect4 }[] = [];
    if (zoom < 0) {
      const gr = squarify(gv, 0, 0, w, h);
      d.groups.forEach((g, gi) => {
        const [x, y, gw, gh] = gr[gi]!;
        const p = 1.5;
        const kr = squarify(g.items.map((i) => i.value), x + p, y + p, Math.max(0, gw - 2 * p), Math.max(0, gh - 2 * p));
        g.items.forEach((_, j) => cells.push({ g: gi, j, r: kr[j]! }));
      });
    } else {
      const kr = squarify(d.groups[zoom]!.items.map((i) => i.value), 0, 0, w, h);
      d.groups[zoom]!.items.forEach((_, j) => cells.push({ g: zoom, j, r: kr[j]! }));
      k.caption = `${d.rootLabel} › ${d.groups[zoom]!.label}. Select a cell to go back.`;
    }
    cells.forEach((c, i) => {
      const g = d.groups[c.g]!;
      const it = g.items[c.j]!;
      const tone = TREE_TONES[c.g % 4]!;
      const [x, y, cw, ch] = c.r;
      const rx = x + 1;
      const ry = y + 1;
      const rw = Math.max(0, cw - 2);
      const rh = Math.max(0, ch - 2);
      const m = k.mark(g.label, { title: it.label, rows: [sw(tone, g.label, `${money(it.value, d.prefix)}${d.per}`), row('Of group', pct(it.value / gv[c.g]!)), row('Of total', pct(it.value / tot))] });
      m.toggle = `z:${c.g}`;
      m.nodes.push({ t: 'rect', x: r2(rx), y: r2(ry), w: r2(rw), h: r2(rh), r: Math.min(4, rw / 2, rh / 2), fill: tone, fade: true, dl: i * 30 });
      const on = onFill(tone);
      const v = money(it.value, d.prefix);
      const lab = (xx: number, yy: number, s: string, strong: boolean) => k.text(m.nodes, xx, yy, s, { kind: 'vl', strong, tone: on.tone, halo: on.halo, fade: true, dl: 500 });
      if (rw > measure(it.label, 12, 600) + 16 && rh > 40) {
        lab(rx + 8, ry + 19, it.label, true);
        lab(rx + 8, ry + 35, v, false);
      } else if (rw > measure(it.label, 11, 600) + 12 && rh > 22) lab(rx + 6, ry + 16, it.label, true);
      else if (rw > measure(v, 11) + 10 && rh > 20) lab(rx + 5, ry + 15, v, false);
    });
    if (zoom < 0) k.caption = `${d.rootLabel}. Select a cell to open its group.`;
    k.start = 0;
  },
};

/* ---------- sunburst ---------- */
export interface HierarchyData {
  caption: string;
  /** What the values count ("Hours"). */
  unit: string;
  /** Short unit after a value ("h"). */
  short: string;
  root: PartsNode;
}
const HIER_NOTE = (z: PNode) => `${trail(z).join(' › ')}${z.parent ? '. Select the centre to zoom out.' : '. Select a ring to zoom in.'}`;
const ICE_NOTE = (z: PNode) => `${trail(z).join(' › ')}${z.parent ? '. Select the first column to zoom out.' : '. Select a section to zoom in.'}`;

function hierLegend(d: HierarchyData): ChartLegendEntry[] {
  return entries((d.root.children ?? []).map((c, i) => ({ key: c.name, label: c.name, tone: GROUP_TONES[i % 4]! })));
}
function hierTable(d: HierarchyData) {
  const list = partition(d.root);
  return { caption: d.caption, columns: ['Area / item', d.unit], rows: outline(list).map(({ n, pad }) => [`${pad}${n.n.name}`, fmtInt(n.value)]) };
}
/** Depth 1 solid, depth 2 a lighter step of the same hue, depth 3 and deeper its hatch. */
function hierFill(k: ChartKit, hatches: ChartMarkFill[], n: PNode): { fill: ChartMarkFill; opacity?: number; tone: ChartTone; hatch: boolean } {
  const tone = GROUP_TONES[n.top % 4]!;
  if (n.depth <= 1) return { fill: tone, tone, hatch: false };
  if (n.depth === 2) return { fill: tone, opacity: 0.55, tone, hatch: false };
  hatches[n.top] ??= k.hatch(tone, 6, 1.1, 0.1, { op: 0.5 });
  return { fill: hatches[n.top]!, tone, hatch: true };
}
const HIER_DEMO: HierarchyData = {
  caption: 'Time in the product, by area and feature',
  unit: 'Hours',
  short: 'h',
  root: {
    name: 'All usage',
    children: [
      { name: 'Docs', children: [{ name: 'Editing', children: [{ name: 'Writing', value: 248 }, { name: 'Formatting', value: 96 }, { name: 'Tables', value: 54 }] }, { name: 'Comments', children: [{ name: 'Threads', value: 88 }, { name: 'Mentions', value: 41 }] }, { name: 'Templates', value: 62 }] },
      { name: 'Projects', children: [{ name: 'Boards', children: [{ name: 'Kanban', value: 132 }, { name: 'Timeline', value: 71 }] }, { name: 'Tasks', value: 154 }, { name: 'Goals', value: 38 }] },
      { name: 'Chat', children: [{ name: 'Channels', value: 118 }, { name: 'Direct messages', value: 84 }, { name: 'Huddles', value: 29 }] },
      { name: 'Admin', children: [{ name: 'Members', value: 22 }, { name: 'Billing', value: 9 }, { name: 'Security', value: 14 }] },
    ],
  },
};
export const sunburst: ChartSpec<HierarchyData> = {
  id: 'sunburst',
  name: 'Sunburst',
  use: 'Use it for a nested breakdown, two or three levels deep, that people explore by zooming.',
  accent: 'blue',
  summary: 'Time spent in the product by area and feature, 1,260 hours this week. Docs takes the largest share, mostly writing.',
  height: (w) => Math.round(clamp(w * 0.9, 280, 420)),
  legend: (_v, d) => hierLegend(d),
  demo: HIER_DEMO,
  table: hierTable,
  build(k, { data: d, w, h, folded }) {
    const list = partition(d.root);
    const root = list[0]!;
    const z = zoomOf(list, folded);
    const maxD = Math.max(...list.map((n) => n.depth));
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 4;
    const r0 = R * 0.26;
    const bw = (R - r0) / Math.max(maxD - z.depth, 1);
    const dx = z.x1 - z.x0;
    const hatches: ChartMarkFill[] = [];
    const centre = k.mark(z.parent ? z.parent.n.name : 'centre', { title: z.n.name, rows: [row(d.unit, fmtInt(z.value)), ...(z.parent ? [row('Select to go back to', z.parent.n.name)] : [])] });
    if (z.parent) centre.toggle = zkey(z);
    centre.nodes.push({ t: 'circle', cx: r2(cx), cy: r2(cy), r: r2(r0 - 2), fill: 't1' });
    const cn = measure(z.n.name, 13, 600) < r0 * 1.8 ? z.n.name : `${z.n.name.slice(0, 8)}…`;
    k.text(centre.nodes, cx, cy - 4, cn, { anchor: 'middle', kind: 'ttl' });
    k.text(centre.nodes, cx, cy + 12, `${fmtInt(z.value)} ${d.short}`, { anchor: 'middle' });
    list.forEach((n) => {
      const rd = n.depth - z.depth;
      if (!n.depth || rd <= 0) return;
      // only what sits under the zoomed node
      if (n.x0 < z.x0 - 1e-9 || n.x1 > z.x1 + 1e-9) return;
      const ri = r0 + (rd - 1) * bw;
      const ro = Math.min(ri + bw, R);
      if (ri >= R - 0.5) return;
      const a0 = clamp((n.x0 - z.x0) / dx, 0, 1) * TAU;
      const a1 = clamp((n.x1 - z.x0) / dx, 0, 1) * TAU;
      if (a1 - a0 < 0.002) return;
      const fl = hierFill(k, hatches, n);
      const group = root.n.children?.[n.top]?.name ?? n.n.name;
      const m = k.mark(group, { title: n.n.name, rows: [sw(fl.hatch ? 't3' : fl.tone, n.parent && n.parent.depth ? n.parent.n.name : 'Area', `${fmtInt(n.value)} ${d.short}`), row(`Of ${n.parent!.n.name}`, pct(n.value / n.parent!.value)), row('Of all usage', pct(n.value / root.value))] });
      if (n.kids.length) m.toggle = zkey(n);
      m.nodes.push({ t: 'path', d: sector(cx, cy, ri, ro, a0, a1 - 0.0005), fill: fl.fill, fillOpacity: fl.opacity, ring: true, fade: true, dl: rd * 120 });
      const rm = (ri + ro) / 2;
      const am = (a0 + a1) / 2;
      const len = (a1 - a0) * rm;
      if (bw < 18) return;
      const on = n.depth <= 1 ? onFill(fl.tone) : { tone: 'text' as ChartTone, halo: true };
      const [x, y] = pt(cx, cy, rm, am);
      let s = n.n.name;
      if (measure(s, 11, 600) > len - 10) s = '';
      if (!s && a1 - a0 > 0.35 && measure(n.n.name, 11, 600) < bw - 8) {
        let deg = (am * 180) / Math.PI - 90;
        if (am > Math.PI) deg += 180;
        k.text(m.nodes, x, y + 4, n.n.name, { anchor: 'middle', kind: 'vl', tone: on.tone, halo: on.halo, rot: r2(deg), fade: true, dl: 500 });
      } else if (s) {
        let deg = (am * 180) / Math.PI;
        if (am > Math.PI / 2 && am < Math.PI * 1.5) deg += 180;
        k.text(m.nodes, x, y + 4, s, { anchor: 'middle', kind: 'vl', tone: on.tone, halo: on.halo, rot: r2(deg), fade: true, dl: 500 });
      }
    });
    k.caption = HIER_NOTE(z);
    k.start = 0;
  },
};

/* ====================================================================
 * Icicle
 * ==================================================================== */
export const icicle: ChartSpec<HierarchyData> = {
  id: 'icicle',
  name: 'Icicle (partition)',
  use: 'Use it for a deep hierarchy where every level needs a readable label.',
  accent: 'blue',
  summary: 'Docs site pageviews by section, 201k this month. Docs takes 79k, led by the getting-started guide.',
  height: (w) => Math.round(clamp(w * 0.7, 280, 400)),
  legend: (_v, d) => hierLegend(d),
  demo: {
    caption: 'Pageviews by section and page',
    unit: 'Pageviews',
    short: '',
    root: {
      name: 'All pages',
      children: [
        { name: 'Docs', children: [{ name: 'Guides', children: [{ name: 'Getting started', value: 41200 }, { name: 'Authentication', value: 18600 }, { name: 'Webhooks', value: 9800 }] }, { name: 'API reference', children: [{ name: 'REST', value: 27400 }, { name: 'GraphQL', value: 11300 }] }, { name: 'SDKs', children: [{ name: 'JavaScript', value: 14900 }, { name: 'Python', value: 10200 }, { name: 'Go', value: 3900 }] }] },
        { name: 'Blog', children: [{ name: 'Engineering', value: 12800 }, { name: 'Product updates', value: 9100 }, { name: 'Customer stories', value: 5200 }] },
        { name: 'Pricing', children: [{ name: 'Plans', value: 21400 }, { name: 'Enterprise', value: 6300 }] },
        { name: 'Changelog', children: [{ name: '2026', value: 7600 }, { name: 'Archive', value: 1800 }] },
      ],
    },
  },
  table: hierTable,
  build(k, { data: d, w, h, folded }) {
    const list = partition(d.root);
    const root = list[0]!;
    const z = zoomOf(list, folded);
    const maxD = Math.max(...list.map((n) => n.depth));
    const cw = w / (maxD - z.depth + 1);
    const dy = z.x1 - z.x0;
    const hatches: ChartMarkFill[] = [];
    list.forEach((n) => {
      if (n.depth < z.depth) return;
      if (n !== z && (n.x0 < z.x0 - 1e-9 || n.x1 > z.x1 + 1e-9)) return;
      const x = (n.depth - z.depth) * cw;
      const y = ((n.x0 - z.x0) / dy) * h;
      const hh = ((n.x1 - n.x0) / dy) * h;
      if (hh < 0.3) return;
      const isZ = n === z;
      const fl = n.depth ? hierFill(k, hatches, n) : { fill: 'n4' as ChartMarkFill, tone: 'n4' as ChartTone, hatch: false, opacity: undefined };
      const group = n.depth ? (root.n.children?.[n.top]?.name ?? n.n.name) : n.n.name;
      const rows: ChartTipRow[] = [sw(fl.hatch ? 't3' : fl.tone, d.unit, `${fmtInt(n.value)} ${d.short}`.trim())];
      if (n.parent) rows.push(row(`Of ${n.parent.n.name}`, pct(n.value / n.parent.value)));
      rows.push(row('Of all', pct(n.value / root.value)));
      const m = k.mark(group, { title: n.n.name, rows });
      if (n.kids.length && !isZ) m.toggle = zkey(n);
      else if (isZ && n.parent) m.toggle = zkey(n);
      const rw = Math.max(0, cw - 2);
      const rh = Math.max(0, hh - 2);
      m.nodes.push({ t: 'rect', x: r2(x + 1), y: r2(y + 1), w: r2(rw), h: r2(rh), r: Math.min(4, rh / 2), fill: fl.fill, fillOpacity: fl.opacity, fade: true, dl: (n.depth - z.depth) * 140 });
      const on = n.depth <= 1 && n.depth ? onFill(fl.tone) : { tone: 'text' as ChartTone, halo: n.depth > 1 };
      const room = cw - 16;
      if (hh > 20 && room > 24) {
        let s = n.n.name;
        while (s.length > 1 && measure(s, 12, 600) > room) s = `${s.slice(0, -2)}…`;
        if (s.length > 2) {
          const v = fmtK(n.value);
          if (hh > 40) {
            k.text(m.nodes, x + 9, y + hh / 2 - 3, s, { kind: 'vl', strong: true, tone: on.tone, halo: on.halo, fade: true, dl: 500 });
            k.text(m.nodes, x + 9, y + hh / 2 + 13, v, { kind: 'vl', tone: on.tone, halo: on.halo, fade: true, dl: 500 });
          } else k.text(m.nodes, x + 9, y + hh / 2 + 4, s, { kind: 'vl', strong: true, tone: on.tone, halo: on.halo, fade: true, dl: 500 });
        }
      }
    });
    k.caption = ICE_NOTE(z);
    k.start = 0;
  },
};

/* ====================================================================
 * Waffle
 * ==================================================================== */
export interface WaffleData {
  caption: string;
  /** How many people or things the 100 squares stand for. */
  total: number;
  unit: string;
  /** Whole percentages that add up to 100. The `ring` item draws open dots. */
  items: { label: string; value: number; tone: ChartTone; ring?: boolean }[];
}
export const waffle: ChartSpec<WaffleData> = {
  id: 'waffle',
  name: 'Waffle (10×10)',
  use: 'Use it for a share people should read as “so many in a hundred”.',
  accent: 'blue',
  summary: 'Device used by 2,000 survey respondents: mobile 54%, desktop 33%, tablet 9%, other 4%. Each dot is 1%.',
  height: (w) => Math.round(clamp(w * 0.8, 240, 320)),
  legend: (_v, d) => entries(d.items.map((i) => ({ key: i.label, label: i.label, tone: i.tone, texture: i.ring ? 'ring' : 'solid' }))),
  demo: { caption: 'Device used by survey respondents', total: 2000, unit: 'Respondents', items: [['Mobile', 54, 'acc'], ['Desktop', 33, 't3'], ['Tablet', 9, 't2'], ['Other', 4, 't3']].map(([label, value, tone], i) => ({ label: label as string, value: value as number, tone: tone as ChartTone, ring: i === 3 })) },
  table: (d) => ({ caption: d.caption, columns: ['Group', 'Share', d.unit], rows: d.items.map((i) => [i.label, `${i.value}%`, fmtInt((i.value / 100) * d.total)]) }),
  build(k, { data: d, w, h }) {
    const g = 3;
    const s = Math.floor((Math.min(w, h) - 9 * g) / 10);
    const size = s * 10 + g * 9;
    const x0 = (w - size) / 2;
    const y0 = (h - size) / 2;
    const rad = (s + g) * 0.34;
    let i = 0;
    d.items.forEach((it) => {
      const m = k.mark(it.label, { title: it.label, rows: [sw(it.tone, 'Share', `${it.value}%`), row(d.unit, fmtInt((it.value / 100) * d.total))] });
      for (let j = 0; j < it.value; j++, i++) {
        const r = Math.floor(i / 10);
        const c = i % 10;
        const x = x0 + c * (s + g) + s / 2;
        const y = y0 + r * (s + g) + s / 2;
        if (it.ring) k.circle(m.nodes, x, y, rad - 0.75, 'card', { outline: it.tone, grow: 's', dl: r * 40 + c * 6 });
        else k.circle(m.nodes, x, y, rad, it.tone, { grow: 's', dl: r * 40 + c * 6 });
      }
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Funnel
 * ==================================================================== */
export interface FunnelData {
  caption: string;
  unit: string;
  steps: { label: string; value: number }[];
}
export const funnel: ChartSpec<FunnelData> = {
  id: 'funnel',
  name: 'Funnel',
  use: 'Use it for drop-off through ordered steps, with the conversion between each pair.',
  accent: 'blue',
  summary: 'Sign-up funnel, last 30 days: 24,800 visited pricing and 860 upgraded to paid, 3.5% overall. The biggest drop is pricing to sign-up, 38% convert.',
  height: (w) => (w < 480 ? 420 : 360),
  demo: { caption: 'Sign-up funnel, last 30 days', unit: 'People', steps: [['Visited pricing', 24800], ['Started sign-up', 9420], ['Verified email', 6310], ['Created workspace', 4870], ['Invited a teammate', 2140], ['Upgraded to paid', 860]].map(([label, value]) => ({ label: label as string, value: value as number })) },
  table: (d) => ({ caption: d.caption, columns: ['Step', d.unit, 'From previous step'], rows: d.steps.map((s, i) => [s.label, fmtInt(s.value), i ? pct(s.value / d.steps[i - 1]!.value) : '—']) }),
  build(k, { data: d, w, h }) {
    const n = d.steps.length;
    const narrow = w < 480;
    const gut = narrow ? 0 : 156;
    const pw = w - gut;
    const top = narrow ? 18 : 0;
    const unit = (h - top * n) / (n + (n - 1) * 0.62);
    const bh = unit;
    const cg = unit * 0.62;
    const hat = k.hatch('t2', 6, 0.8, 0, { op: 0.7 });
    const max = d.steps[0]!.value;
    const wOf = (v: number) => Math.max(6, (pw * v) / max);
    d.steps.forEach((s, i) => {
      const y = i * (bh + cg + top) + top;
      const ww = wOf(s.value);
      const x = gut + (pw - ww) / 2;
      const last = i === n - 1;
      const tone: ChartTone = last ? 'acc' : 't2';
      if (i > 0) {
        const pv = d.steps[i - 1]!.value;
        const pwid = wOf(pv);
        const px = gut + (pw - pwid) / 2;
        const py = y - cg - (narrow ? top : 0);
        k.bg.push({ t: 'path', d: `M${r2(px)},${r2(py)}L${r2(px + pwid)},${r2(py)}L${r2(x + ww)},${r2(y - (narrow ? top : 0))}L${r2(x)},${r2(y - (narrow ? top : 0))}Z`, fill: hat, fade: true, dl: i * 80 });
        const cl = `↓ ${((s.value / pv) * 100).toFixed(1)}% continue`;
        const cwid = measure(cl, 11) * 1.08 + 14;
        const cy = narrow ? y - top - cg / 2 : py + cg / 2;
        k.fg.push({ t: 'rect', x: r2(gut + pw / 2 - cwid / 2), y: r2(cy - 9), w: r2(cwid), h: 18, r: 9, fill: 'card' });
        k.text(k.fg, gut + pw / 2, cy + 4, cl, { anchor: 'middle' });
      }
      const rows: ChartTipRow[] = [sw(tone, d.unit, fmtInt(s.value)), row('Of first step', pct(s.value / max, 1))];
      if (i) rows.push(row('From previous step', pct(s.value / d.steps[i - 1]!.value, 1)));
      const m = k.mark(s.label, { title: s.label, rows }, [x - 2, y, ww + 4, bh]);
      k.ticks(m.nodes, x, y, x + ww, y + bh, tone, { tw: 2, gap: 2, center: false, fade: true, dl: (_x, kk) => i * 70 + kk * 4 });
      if (narrow) {
        k.text(m.nodes, 0, y - 6, s.label, { kind: 'ttl' });
        k.text(m.nodes, w, y - 6, fmtK(s.value), { anchor: 'end' });
      } else {
        k.text(m.nodes, 0, y + bh / 2 - 4, s.label, { kind: 'ttl' });
        k.text(m.nodes, 0, y + bh / 2 + 13, fmtInt(s.value), {});
      }
      const vl = pct(s.value / max, s.value / max < 0.1 ? 1 : 0);
      if (x + ww + 8 + measure(vl, 12, 600) < w) k.text(m.nodes, x + ww + 8, y + bh / 2 + 4, vl, { kind: 'vl', strong: last, tone: 'text', fade: true, dl: 600 });
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Marimekko
 * ==================================================================== */
export interface MosaicData {
  caption: string;
  prefix: string;
  /** Columns, widest first or in any order: `size` sets the width. */
  columns: { label: string; short: string; size: number }[];
  segments: string[];
  /** Per column, the share of each segment (adds up to 1). */
  shares: number[][];
}
const MEKKO_TONES: ChartTone[] = ['acc', 'acct', 'n2', 'acc'];
export const marimekko: ChartSpec<MosaicData> = {
  id: 'marimekko',
  name: 'Marimekko / mosaic',
  use: 'Use it for two-way shares, where column width is each group’s size.',
  accent: 'blue',
  summary: 'Software revenue by region and customer segment, $11.4B in total. North America is the largest region; enterprise leads in every region except Latin America.',
  height: (w) => Math.round(clamp(w * 0.66, 280, 360)),
  legend: (_v, d) => entries(d.segments.map((s, i) => ({ key: s, label: s, tone: MEKKO_TONES[i % 4]!, texture: i === 3 ? 'hatch' : 'solid' }))),
  demo: {
    caption: 'Software revenue by region and customer segment',
    prefix: '$',
    columns: [['North America', 'NA', 4.2e9], ['Europe', 'EU', 3.1e9], ['Asia Pacific', 'APAC', 2.6e9], ['Latin America', 'LatAm', 0.9e9], ['Middle East & Africa', 'MEA', 0.6e9]].map(([label, short, size]) => ({ label: label as string, short: short as string, size: size as number })),
    segments: ['Enterprise', 'Mid-market', 'Small business', 'Consumer'],
    shares: [[0.46, 0.27, 0.17, 0.1], [0.38, 0.31, 0.2, 0.11], [0.29, 0.24, 0.26, 0.21], [0.22, 0.25, 0.31, 0.22], [0.31, 0.2, 0.28, 0.21]],
  },
  table: (d) => ({ caption: d.caption, columns: ['Region', 'Revenue', ...d.segments], rows: d.columns.map((c, i) => [c.label, money(c.size, d.prefix), ...d.shares[i]!.map((s) => pct(s))]) }),
  build(k, { data: d, w, h }) {
    const gl = 42;
    const pw = w - gl;
    const tot = sum(d.columns.map((c) => c.size));
    // region labels first: the full name if it fits, else the short one; rows avoid collisions
    const rowEnd: number[] = [];
    const labs: { l: string; v: string; c: number; r: number; mid: number }[] = [];
    let cx0 = gl;
    d.columns.forEach((c) => {
      const cw = (pw * c.size) / tot;
      const l = cw > measure(c.label, 11) * 1.1 + 8 ? c.label : c.short;
      const v = money(c.size, d.prefix);
      const bw = Math.max(measure(l, 11), measure(v, 11)) * 1.1;
      const centre = clamp(cx0 + cw / 2, gl + bw / 2, w - bw / 2);
      let r = 0;
      while (rowEnd[r] != null && rowEnd[r]! > centre - bw / 2 - 8) r++;
      rowEnd[r] = centre + bw / 2;
      labs.push({ l, v, c: centre, r, mid: cx0 + cw / 2 });
      cx0 += cw;
    });
    const rows = rowEnd.length;
    const gb = 36 + (rows - 1) * 34;
    const top = 8;
    const ph = h - gb - top;
    const hat = k.hatch('acc', 5, 1.2, 0.08, { op: 0.55 });
    const fills: ChartMarkFill[] = ['acc', 'acct', 'n2', hat];
    [0, 0.5, 1].forEach((t) => {
      const y = top + ph - ph * t;
      k.hgrid(gl, w, y, t === 0);
      k.text(k.bg, gl - 8, Math.round(y) + 4, pct(t), { anchor: 'end' });
    });
    let x = gl;
    d.columns.forEach((c, ci) => {
      const cw = (pw * c.size) / tot;
      let yb = top + ph;
      d.shares[ci]!.forEach((s, si) => {
        const hh = ph * s;
        const tone = MEKKO_TONES[si % 4]!;
        const m = k.mark(d.segments[si]!, { title: `${c.label} · ${d.segments[si]!}`, rows: [sw(si === 3 ? hat : tone, 'Share of region', pct(s)), row('Revenue', money(c.size * s, d.prefix)), row('Region size', money(c.size, d.prefix))] });
        k.bar(m.nodes, x, yb - hh, x + cw, yb, si === d.segments.length - 1 ? 't' : 'n', fills[si % 4]!, { r: 4, ring: true });
        m.nodes[m.nodes.length - 1]!.fade = true;
        (m.nodes[m.nodes.length - 1] as { dl?: number }).dl = ci * 60;
        const l = pct(s);
        if (cw > measure(l, 11, 600) + 10 && hh > 20) {
          const on = si === 3 ? { tone: 'text' as ChartTone, halo: true } : onFill(tone);
          k.text(m.nodes, x + cw / 2, yb - hh / 2 + 4, l, { anchor: 'middle', kind: 'vl', tone: on.tone, halo: on.halo, fade: true, dl: 500 });
        }
        yb -= hh;
      });
      const L = labs[ci]!;
      const ly = top + ph + 12 + L.r * 34;
      if (L.r) k.bg.push({ t: 'path', d: `M${r2(L.mid)},${top + ph + 3}L${r2(L.mid)},${r2(ly - 10)}L${r2(L.c)},${r2(ly - 10)}L${r2(L.c)},${r2(ly - 8)}`, stroke: 't1', sw: 1 });
      k.text(k.bg, L.c, ly + 4, L.l, { anchor: 'middle' });
      k.text(k.bg, L.c, ly + 19, L.v, { anchor: 'middle', kind: 'cat' });
      x += cw;
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Nightingale
 * ==================================================================== */
export interface PolarData {
  caption: string;
  unit: string;
  /** Value at the outer ring. */
  max: number;
  /** Values at the guide rings. */
  rings: number[];
  items: { label: string; value: number }[];
}
const polarArea: ChartSpec<PolarData> = {
  id: 'polar-area',
  name: 'Nightingale / polar area',
  use: 'Use it for a cyclical breakdown, such as months, where the season is the story.',
  accent: 'blue',
  summary: 'Average monthly rainfall in Bergen, 2,250 mm a year. September is the wettest month at 283 mm, May the driest at 106 mm.',
  height: (w) => Math.round(clamp(w * 0.86, 280, 380)),
  demo: { caption: 'Average monthly rainfall in Bergen', unit: 'mm', max: 300, rings: [150, 300], items: [['Jan', 190], ['Feb', 152], ['Mar', 170], ['Apr', 114], ['May', 106], ['Jun', 132], ['Jul', 148], ['Aug', 190], ['Sep', 283], ['Oct', 271], ['Nov', 259], ['Dec', 235]].map(([label, value]) => ({ label: label as string, value: value as number })) },
  table: (d) => ({ caption: d.caption, columns: ['Month', 'Rainfall'], rows: d.items.map((i) => [i.label, `${i.value} ${d.unit}`]) }),
  build(k, { data: d, w, h }) {
    const n = d.items.length;
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 22;
    const sl = TAU / n;
    const total = sum(d.items.map((i) => i.value));
    const topI = d.items.reduce((b, x, j) => (x.value > d.items[b]!.value ? j : b), 0);
    d.rings.forEach((v) => {
      const r = R * Math.sqrt(v / d.max);
      k.bg.push({ t: 'path', d: arcLine(cx, cy, r, 0, TAU - 1e-3), stroke: 't2', sw: 1, dash: '1 3' });
    });
    const every = R < 90 ? 3 : R < 130 ? 2 : 1;
    d.items.forEach((it, i) => {
      const r = R * Math.sqrt(it.value / d.max);
      const a0 = i * sl;
      const a1 = a0 + sl;
      const tone: ChartTone = i === topI ? 'acc' : 'n1';
      const m = k.mark(it.label, { title: it.label, rows: [sw(tone, 'Rainfall', `${it.value} ${d.unit}`), row('Of the year', pct(it.value / total, 1))] });
      m.nodes.push({ t: 'path', d: sector(cx, cy, 0, Math.max(r, 0.1), a0, a1), fill: tone, ring: true, fade: true, dl: i * 50 });
      if (i === topI) {
        const [x, y] = pt(cx, cy, r * 0.74, a0 + sl / 2);
        const s = `${it.value} ${d.unit}`;
        if (r * sl * 0.74 > measure(s, 12, 600) * 0.7) k.text(m.nodes, x, y + 4, s, { anchor: 'middle', kind: 'vl', tone: 'onAcc', fade: true, dl: 500 });
      }
      if (i % every === 0) {
        const [x, y] = pt(cx, cy, R + 12, a0 + sl / 2);
        k.text(k.fg, x, y + 4, it.label, { anchor: 'middle' });
      }
    });
    d.rings.forEach((v, i) => {
      const r = R * Math.sqrt(v / d.max) - (i === d.rings.length - 1 ? 9 : 0);
      const [x, y] = pt(cx, cy, r, 5 * sl);
      k.text(k.fg, x, y + 3, `${v} ${d.unit}`, { anchor: 'middle', halo: true });
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Stacked progress bar
 * ==================================================================== */
export interface StackedProgressData {
  caption: string;
  unit: string;
  capacity: number;
  free: string;
  parts: { label: string; value: number }[];
}
const stackedProgress: ChartSpec<StackedProgressData> = {
  id: 'stacked-progress',
  name: 'Stacked progress bar',
  use: 'Use it for how one capacity is used up, part by part, with what is left.',
  accent: 'blue',
  summary: 'Storage: 72.6 GB of 100 GB used. Photos 24.1 GB, videos 19.8, documents 12.6, apps 8.3, messages 4.2, system 3.6; 27.4 GB free.',
  height: () => 220,
  legend: () => [],
  demo: { caption: 'Storage used by category', unit: 'GB', capacity: 100, free: 'free', parts: [['Photos', 24.1], ['Videos', 19.8], ['Documents', 12.6], ['Apps', 8.3], ['Messages', 4.2], ['System', 3.6]].map(([label, value]) => ({ label: label as string, value: value as number })) },
  table: (d) => {
    const used = sum(d.parts.map((p) => p.value));
    return { caption: d.caption, columns: ['Category', 'Size'], rows: [...d.parts.map((p) => [p.label, `${p.value} ${d.unit}`]), [d.free[0]!.toUpperCase() + d.free.slice(1), `${(d.capacity - used).toFixed(1)} ${d.unit}`]] };
  },
  build(k, { data: d, w }) {
    const used = sum(d.parts.map((p) => p.value));
    const bh = 32;
    const by = 30;
    k.text(k.bg, 0, 14, `${used.toFixed(1)} ${d.unit} of ${d.capacity} ${d.unit} used`, { kind: 'cat' });
    k.text(k.bg, w, 14, `${(d.capacity - used).toFixed(1)} ${d.unit} ${d.free}`, { anchor: 'end' });
    const usedW = (w * used) / d.capacity;
    k.ticks(k.bg, usedW, by, w, by + bh, 't1', { tw: 2, gap: 2, center: false });
    const segs: { x: number; wd: number; p: StackedProgressData['parts'][number]; tone: ChartTone; m: ReturnType<ChartKit['mark']> }[] = [];
    let x = 0;
    d.parts.forEach((p, i) => {
      const wd = (w * p.value) / d.capacity;
      const tone = SERIES_TONES[i % 6]!;
      const m = k.mark(p.label, { title: p.label, rows: [sw(tone, 'Size', `${p.value} ${d.unit}`), row('Of used', pct(p.value / used, 1)), row('Of capacity', pct(p.value / d.capacity, 1))] }, [x, by - 2, Math.max(wd, 2), bh + 4]);
      k.ticks(m.nodes, x, by, x + Math.max(0, wd - 2), by + bh, tone, { tw: 2, gap: 2, center: false, fade: true, dl: (_x, kk) => i * 90 + kk * 4 });
      segs.push({ x, wd, p, tone, m });
      x += wd;
    });
    k.line(k.fg, x - 1, by - 8, x - 1, by + bh + 6, 'drop', { stroke: 'ink', sw: 1.25 });
    // direct labels with leader lines, packed into rows
    const rowsEnd: number[] = [];
    const rowH = 34;
    const ly0 = by + bh + 26;
    segs.forEach((s) => {
      const val = `${s.p.value} ${d.unit}`;
      const lw = Math.max(measure(s.p.label, 12), measure(val, 12)) + 16;
      const lx = Math.min(s.x + 2, w - lw);
      let r = rowsEnd.findIndex((end) => end < lx - 10);
      if (r < 0) {
        r = rowsEnd.length;
        rowsEnd.push(-1);
      }
      rowsEnd[r] = lx + lw;
      const ly = ly0 + r * rowH;
      const ax = s.x + Math.min(6, s.wd / 2);
      k.line(s.m.nodes, ax, by + bh + 3, ax, ly - 8, 'plain', { stroke: 't1', sw: 1 });
      k.circle(s.m.nodes, lx + 4, ly - 1, 4, s.tone);
      k.text(s.m.nodes, lx + 13, ly + 3, s.p.label, { kind: 'cat', fade: true, dl: 600 });
      k.text(s.m.nodes, lx + 13, ly + 19, val, {});
    });
    k.start = 0;
  },
};

export const partsCharts = {
  pie,
  gauge,
  'radial-bar': radialBar,
  'activity-rings': activityRings,
  treemap,
  sunburst,
  waffle,
  funnel,
  marimekko,
  'polar-area': polarArea,
  icicle,
  'stacked-progress': stackedProgress,
} as const;
