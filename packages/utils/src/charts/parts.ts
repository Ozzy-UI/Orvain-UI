import type { ChartKit } from './kit';
import { fmtInt, fmtK, fmtTrim, measure } from './kit';
import { HIT, OPACITY, RADIUS, STAGGER, WEDGE, stagger } from './constants';
import { catLabel, disc, segment, tickLabel, titleLabel } from './sceneLabels';
import { firstClear, fit, overlaps, textBox, type Box } from './labelFit';
import type { ChartBuildContext, ChartSpec } from './spec';
import type { ChartLegendEntry, ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';

/**
 * Part to whole: pie and donut, gauge, radial bar, activity rings, treemap,
 * sunburst (and its icicle layout), mosaic and polar area. Same engine as the other groups: textures, one accent, a value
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
/** The big centre value of a ring chart (24px) where the ring is large enough, else the value-label size. */
function centreValue(k: ChartKit, into: ChartNode[], x: number, y: number, s: string, big: boolean): void {
  if (big) k.piece.valueLabel(into, x, y, s, { anchor: 'middle', size: 'big' });
  else k.piece.valueLabel(into, x, y, s, { anchor: 'middle', size: 'label' });
}

/** Width of the chord of a round hole of radius `r`, `dy` px from its centre, less a little air. */
const chordW = (r: number, dy: number) => 2 * Math.sqrt(Math.max(0, r * r - dy * dy)) - 8;

/** Points of an arc as line segments, so a path holds only coordinate pairs. */
function arcPts(cx: number, cy: number, r: number, a0: number, a1: number): [number, number][] {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.05));
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) out.push(pt(cx, cy, r, a0 + ((a1 - a0) * i) / n));
  return out;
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

/**
 * A soft wedge: an annular sector whose two sides run `gap / 2` inside its
 * angles (parallel to them, so the gap to the next wedge is the same width all
 * the way out) and whose four corners are rounded to `rc`. A corner never takes
 * more than half the side it sits on, so a thin or short wedge stays a clean
 * rounded shape, never a sliver. Arcs and corners are line segments, so the
 * path holds only coordinate pairs.
 */
export function softSector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, gap: number, rc: number): string {
  const h = gap / 2;
  const e0 = (r: number) => a0 + Math.asin(Math.min(1, h / r));
  const e1 = (r: number) => a1 - Math.asin(Math.min(1, h / r));
  if (r1 - r0 < 1 || e1(r1) - e0(r1) < 1e-3 || e1(r0) - e0(r0) < 1e-3) return '';
  const cO = Math.max(0, Math.min(rc, (r1 - r0) / 2, (r1 * (e1(r1) - e0(r1))) / 2));
  const cI = Math.max(0, Math.min(rc, (r1 - r0) / 2, (r0 * (e1(r0) - e0(r0))) / 2));
  const out: [number, number][] = [];
  // a rounded corner: a quadratic curve from `p` round the corner `c` to `q`, as points
  const corner = (p: [number, number], c: [number, number], q: [number, number]) => {
    for (let j = 1; j < 6; j++) {
      const u = j / 6;
      out.push([(1 - u) * (1 - u) * p[0] + 2 * u * (1 - u) * c[0] + u * u * q[0], (1 - u) * (1 - u) * p[1] + 2 * u * (1 - u) * c[1] + u * u * q[1]]);
    }
  };
  const P = (r: number, a: number) => pt(cx, cy, r, a);
  out.push(P(r1 - cO, e0(r1 - cO)));
  corner(P(r1 - cO, e0(r1 - cO)), P(r1, e0(r1)), P(r1, e0(r1) + cO / r1));
  out.push(...arcPts(cx, cy, r1, e0(r1) + cO / r1, e1(r1) - cO / r1));
  corner(P(r1, e1(r1) - cO / r1), P(r1, e1(r1)), P(r1 - cO, e1(r1 - cO)));
  out.push(P(r0 + cI, e1(r0 + cI)));
  corner(P(r0 + cI, e1(r0 + cI)), P(r0, e1(r0)), P(r0, e1(r0) - cI / r0));
  out.push(...arcPts(cx, cy, r0, e1(r0) - cI / r0, e0(r0) + cI / r0));
  corner(P(r0, e0(r0) + cI / r0), P(r0, e0(r0)), P(r0 + cI, e0(r0 + cI)));
  return `M${f(out[0]!)}${out.slice(1).map((q) => `L${f(q)}`).join('')}Z`;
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
    const hat = k.piece.texture('hatch', 't3', { strength: 'full', ground: false, look: 'light' });
    let acc = 0;
    d.items.forEach((s, i) => {
      const a0 = (acc / tot) * TAU;
      const a1 = ((acc + s.value) / tot) * TAU;
      acc += s.value;
      const fill: ChartMarkFill = s.hatch ? hat : s.shade != null ? 'ink' : s.tone;
      const m = k.mark(s.label, { title: s.label, rows: [sw(s.hatch ? 't3' : s.tone, d.measure, fmtInt(s.value)), row('Share', pct(s.value / tot, 1))] });
      m.nodes.push({ t: 'path', d: sector(cx, cy, ri, R, a0, a1), fill, ...(s.shade != null && !s.hatch ? { fillOpacity: s.shade } : {}), ring: true, fade: true, dl: stagger(i, { step: 'wide' }) });
      const share = s.value / tot;
      const rm = ri > 1 ? (ri + R) / 2 : R * 0.64;
      const label = pct(share);
      if (d.labels !== false && !s.hatch && share >= 0.07 && R - ri >= 26 && (a1 - a0) * rm > measure(label, 12, 600) + 8) {
        const [x, y] = pt(cx, cy, rm, (a0 + a1) / 2);
        const on = onFill(s.tone);
        k.piece.valueLabel(m.nodes, x, y + 4, label, { anchor: 'middle', size: 'tick', tone: on.tone, halo: on.halo, fade: true, dl: STAGGER.late });
      }
    });
    if (ri > 0) {
      const capY = R > 80 ? 22 : 14;
      centreValue(k, k.fg, cx, cy + (R > 80 ? 2 : -2), fit(d.centreValue ?? fmtK(tot), chordW(ri, 0), R > 80 ? 24 : 14, 600), R > 80);
      // The caption stays inside the hole: cut to the chord where it sits.
      const cap = fit(d.centre, chordW(ri, capY + 2));
      if (cap) tickLabel(k, k.fg, cx, cy + capY, cap, { full: d.centre, anchor: 'middle' });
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
  /** A soft hatch inside the part still to reach the target, for print and colour-blind readers (default on). */
  patterns?: boolean | undefined;
}
/** Arc thickness of every round chart: 16px, or 12px when the radius is under 120px. */
const arcWidth = (r: number) => (r >= 120 ? 16 : 12);
/** The soft texture that rides inside a round chart's fill: card-colour lines at ink-faint, never on the track. */
const softTex = (k: ChartKit, name: 'hatch' | 'dot' | 'tick') => k.piece.texture(name, 'card', { strength: 'faint', ground: false, look: 'light' });
export const gauge: ChartSpec<GaugeData> = {
  id: 'gauge',
  name: 'Semi-donut gauge',
  use: 'Use it for one value against a fixed range, with a target to beat.',
  accent: 'blue',
  summary: 'Quarterly bookings: $1.42M of a $2M quota, 71%. The target for this point in the quarter is $1.6M.',
  height: (w) => Math.round(clamp(w * 0.62, 190, 240)),
  legend: (_v, d) => [
    { key: 'value', label: d.measure, tone: 'acc' as const, texture: 'solid' as const },
    ...(d.value < d.target ? [{ key: 'gap', label: 'To target', tone: 'acct' as const, texture: d.patterns === false ? ('solid' as const) : ('hatch' as const) }] : []),
    { key: 'target', label: 'Target', tone: 'ink' as const, texture: 'target' as const },
  ],
  demo: { caption: 'Quarterly bookings against quota', prefix: '$', measure: 'Booked', value: 1.42e6, max: 2e6, target: 1.6e6, targetLabel: 'Target to date', of: 'booked' },
  table: (d) => ({ caption: d.caption, columns: ['Measure', 'Value'], rows: [[d.measure, money(d.value, d.prefix)], [d.targetLabel, money(d.target, d.prefix)], ['Quota', money(d.max, d.prefix)]] }),
  build(k, { data: d, w, h }) {
    /* One roundness: the track, the value and the part still to reach the target are arcs on one radius
       whose ends are all round caps of half the thickness; the target is a short 2px rule, no dots. */
    const R = Math.min(w / 2 - 16, h - 64);
    const cx = w / 2;
    const cy = 16 + R + 8;
    const t = arcWidth(R);
    const rm = R - t / 2;
    const A0 = -Math.PI / 2;
    const span = Math.PI;
    const capA = t / 2 / rm;
    const ang = (v: number) => A0 + span * clamp(v / d.max, 0, 1);
    const fr = d.value / d.max;
    const av = ang(d.value);
    const at = ang(d.target);
    const behind = d.value < d.target;
    const gap = Math.abs(d.target - d.value);
    // the track: the full range in the lightest wash, never textured
    k.bg.push({ t: 'path', d: roundSector(cx, cy, rm, t, A0 + capA, A0 + span - capA), fill: 'wash' });
    // still to reach the target: the accent tint with the soft hatch inside, its start under the value's cap
    if (behind) {
      const g0 = Math.max(A0 + capA, av - capA);
      const g1 = Math.max(g0, at - capA);
      const mg = k.mark('gap', { title: 'To target', rows: [sw('acct', 'Still needed', money(gap, d.prefix)), row(d.targetLabel, money(d.target, d.prefix))] });
      mg.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t, g0, g1), fill: 'acct', fade: true, dl: STAGGER.late / 2 });
      if (d.patterns !== false) mg.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t, g0, g1), fill: softTex(k, 'hatch'), fade: true, dl: STAGGER.late / 2 });
    }
    // the value; a value too small for its caps draws as one cap dot
    const m0 = k.mark('value', { title: `${d.measure} this quarter`, rows: [sw('acc', d.measure, money(d.value, d.prefix)), row('Of quota', pct(fr)), row('Left to quota', money(d.max - d.value, d.prefix))] });
    m0.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t, A0 + capA, Math.max(A0 + capA, av - capA)), fill: 'acc', fade: true });
    // the target: a 2px ink rule 4px past the track on each side
    const [x1, y1] = pt(cx, cy, rm - t / 2 - 4, at);
    const [x2, y2] = pt(cx, cy, rm + t / 2 + 4, at);
    const m1 = k.mark('target', { title: d.targetLabel, rows: [sw('ink', 'Target', money(d.target, d.prefix)), row(behind ? 'Gap' : 'Ahead by', `${behind ? '−' : '+'}${money(gap, d.prefix)}`)] });
    segment(k, m1.nodes, x1, y1, x2, y2, 'ink', 'line', { fade: true, dl: STAGGER.late, series: 'target' });
    m1.nodes.push({ t: 'path', d: `M${r2(x1)},${r2(y1)}L${r2(x2)},${r2(y2)}`, stroke: 'none', sw: HIT.axisHalf });
    // The target label sits outside the arc and its tick: out along the tick, to the side that has room, nudged further out until clear.
    const tl = `Target ${money(d.target, d.prefix)}`;
    const tw = measure(tl);
    const right = Math.sin(at) >= 0;
    const ringBox: Box = { x0: cx - R - 6, x1: cx + R + 6, y0: cy - R - 6, y1: cy + 2 };
    const clearOfArc = (b: Box) => {
      const nx = Math.max(b.x0, Math.min(cx, b.x1));
      const ny = Math.max(b.y0, Math.min(cy, b.y1));
      return Math.hypot(nx - cx, ny - cy) >= R + 6 || !overlaps(b, ringBox);
    };
    const spots = [0, 6, 12, 18, 24, 32, 40, 48, 56].flatMap((o) => {
      const [sx, sy] = pt(cx, cy, R + 12 + o, at);
      const mx = clamp(sx, tw / 2 + 2, w - tw / 2 - 2);
      return (right ? (['start', 'end', 'middle'] as const) : (['end', 'start', 'middle'] as const)).map((an) => {
        const x = an === 'middle' ? mx : sx;
        return { an, x, y: sy - 4, box: textBox(x, sy - 4, tw, an) };
      });
    });
    const spot = firstClear(spots.filter((q) => clearOfArc(q.box)), [], { x0: 0, y0: 0, x1: w, y1: cy }, 0);
    // No clear side spot: above the arc's top, centred on the tick's side.
    if (spot) tickLabel(k, k.fg, spot.x, spot.y, tl, { anchor: spot.an, fade: true, dl: STAGGER.late });
    else tickLabel(k, k.fg, clamp(cx + Math.sin(at) * R, tw / 2 + 2, w - tw / 2 - 2), 12, tl, { anchor: 'middle', fade: true, dl: STAGGER.late });
    // the middle: the % leads, the pair under it, then a soft badge for behind or ahead of target
    const big = R > 80;
    const inner = R - t - 4;
    const vy = cy - (big ? 46 : 38);
    centreValue(k, k.fg, cx, vy, pct(fr), big);
    const sub = `${money(d.value, d.prefix)} of ${money(d.max, d.prefix)} ${d.of}`;
    tickLabel(k, k.fg, cx, vy + 20, fit(sub, chordW(inner, 30)), { full: sub, anchor: 'middle' });
    k.piece.badge(k.fg, cx, vy + 40, behind ? `${money(gap, d.prefix)} to target` : `+${money(gap, d.prefix)} over target`, { tone: behind ? 'warning' : 'success', dl: STAGGER.late });
    tickLabel(k, k.fg, cx - rm, cy + t / 2 + 16, `${d.prefix}0`, { anchor: 'middle' });
    tickLabel(k, k.fg, cx + rm, cy + t / 2 + 16, money(d.max, d.prefix), { anchor: 'middle' });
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
      m.nodes.push({ t: 'path', d: sector(cx, cy, rm - bw / 2, rm + bw / 2, 0, span), fill: k.piece.texture('tick', 't1') });
      m.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, bw, 0, span * (s.value / d.scale)), fill: 'acc', fade: true, dl: stagger(i, { step: 'wide' }) });
      // The name stays: with its value when both fit, else the name alone, cut with an ellipsis to the room left of the arcs.
      const room = (cx - bw / 2 - 10) / 1.1;
      const long = `${s.label} · ${s.value} ${d.unit}`;
      const text = measure(long) < room ? long : fit(s.label, room);
      if (text) catLabel(k, m.nodes, cx - bw / 2 - 6, cy - rm + 4, text, { full: s.label, anchor: 'end' });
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
  /** A soft texture inside each ring's fill (hatch, dot, tick), for print and colour-blind readers (default on). */
  patterns?: boolean | undefined;
}
/** Each ring's soft texture, in ring order. */
const RING_TEX = ['hatch', 'dot', 'tick'] as const;
/** One tone per ring (the legend keys them), so the rings never read as one blue. */
const RING_TONES: readonly ChartTone[] = ['acc', 'purple', 'orange'];
const ringTone = (i: number): ChartTone => RING_TONES[i % RING_TONES.length]!;
const activityRings: ChartSpec<RingsData> = {
  id: 'activity-rings',
  name: 'Activity rings',
  use: 'Use it for progress toward several daily goals at once, including going past them.',
  accent: 'blue',
  summary: 'Today: Move 420 of 600 kcal (70%), Exercise 38 of 30 minutes (127%), Stand 9 of 12 hours (75%).',
  height: (w) => Math.round(clamp(w * 0.8, 240, 300)),
  legend: (_v, d) => d.items.map((s, i) => ({ key: s.label, label: `${s.label} ${s.value} / ${s.goal} ${s.unit}`, tone: ringTone(i), texture: d.patterns === false ? ('solid' as const) : RING_TEX[i % RING_TEX.length]! })),
  demo: { caption: 'Daily activity goals', items: [['Move', 420, 600, 'kcal'], ['Exercise', 38, 30, 'min'], ['Stand', 9, 12, 'h']].map(([label, value, goal, unit]) => ({ label: label as string, value: value as number, goal: goal as number, unit: unit as string })) },
  table: (d) => ({ caption: d.caption, columns: ['Ring', 'Today', 'Goal', 'Progress'], rows: d.items.map((i) => [i.label, `${i.value} ${i.unit}`, `${i.goal} ${i.unit}`, pct(i.value / i.goal)]) }),
  build(k, { data: d, w, h }) {
    /* Same arc rule as the gauge: a wash track, round caps of half the thickness, a soft texture inside the fill only.
       Past the goal, the extra lap is drawn on top, set off by a card-colour edge (the blue ring in the deeper step). */
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) / 2 - 4;
    const t = arcWidth(R);
    const gap = 4;
    d.items.forEach((s, i) => {
      const rm = R - t / 2 - i * (t + gap);
      const capA = t / 2 / rm;
      const fr = s.value / s.goal;
      const tone = ringTone(i);
      const tex = d.patterns === false ? undefined : softTex(k, RING_TEX[i % RING_TEX.length]!);
      const rows: ChartTipRow[] = [sw(tone, 'Today', `${s.value} ${s.unit}`), row('Goal', `${s.goal} ${s.unit}`)];
      if (fr > 1) rows.push(sw(tone === 'acc' ? 'accd' : tone, 'Past goal', `${s.value - s.goal} ${s.unit}`));
      rows.push(row('Progress', pct(fr)));
      const m = k.mark(s.label, { title: s.label, rows });
      m.nodes.push({ t: 'path', d: sector(cx, cy, rm - t / 2, rm + t / 2, 0, TAU - 1e-3), fill: 'wash' });
      const dl = stagger(i * 2, { step: 'wide' });
      const arcs: [string, ChartTone, number | undefined][] = [];
      if (fr <= 1) arcs.push([roundSector(cx, cy, rm, t, capA, Math.max(capA, TAU * fr - capA)), tone, dl]);
      else {
        arcs.push([sector(cx, cy, rm - t / 2, rm + t / 2, 0, TAU - 1e-3), tone, dl]);
        const e = TAU * Math.min(fr - 1, 0.98);
        const past = stagger(i * 2 + 3, { step: 'wide' });
        m.nodes.push({ t: 'path', d: roundSector(cx, cy, rm, t + 4, capA, Math.max(capA, e - capA)), fill: 'card', fade: true, dl: past });
        arcs.push([roundSector(cx, cy, rm, t, capA, Math.max(capA, e - capA)), tone === 'acc' ? 'accd' : tone, past]);
      }
      arcs.forEach(([p, f, at]) => {
        m.nodes.push({ t: 'path', d: p, fill: f, fade: true, dl: at });
        if (tex) m.nodes.push({ t: 'path', d: p, fill: tex, fade: true, dl: at });
      });
    });
    k.start = 0;
  },
};

/* ====================================================================
 * Hierarchy helpers: treemap, sunburst (rings and icicle)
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
      k.piece.bar(m.nodes, rx, ry, rx + rw, ry + rh, { tone, fade: true, dl: stagger(i, { step: 'tight', max: STAGGER.late }) });
      const on = onFill(tone);
      const v = money(it.value, d.prefix);
      const lab = (xx: number, yy: number, s: string, strong: boolean) => k.piece.valueLabel(m.nodes, xx, yy, s, { size: 'tick', strong, tone: on.tone, halo: on.halo, fade: true, dl: STAGGER.late, title: strong && s !== it.label ? it.label : undefined });
      // The name is kept (cut to the cell with an ellipsis); the value is the first thing to go.
      const pad = rh > 40 ? 8 : 6;
      const name = rh > 22 ? fit(it.label, rw - 2 * pad, 12, 600) : '';
      if (name.length > 1) {
        lab(rx + pad, ry + (rh > 40 ? 19 : 16), name, true);
        if (rh > 40 && measure(v) <= rw - 2 * pad) lab(rx + pad, ry + 35, v, false);
      } else if (rw > measure(v) + 10 && rh > 20) lab(rx + 5, ry + 15, v, false);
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
  if (n.depth === 2) return { fill: tone, opacity: OPACITY.inkSoft, tone, hatch: false };
  hatches[n.top] ??= k.piece.texture('hatch', tone, { strength: 'faint', look: 'airy' });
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
/* ---------- icicle: the sunburst's partition layout, one column per level ---------- */
const ICICLE_DEMO: HierarchyData = {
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
  };
function buildIcicle(k: ChartKit, { data: d, w, h, folded }: ChartBuildContext<HierarchyData>): void {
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
    const cell = k.piece.bar(m.nodes, x + 1, y + 1, x + 1 + rw, y + 1 + rh, { tone: fl.tone, fill: fl.fill, fade: true, dl: stagger((n.depth - z.depth) * 2, { step: 'wide' }) });
    if (fl.opacity != null) cell.fillOpacity = fl.opacity;
    // a soft tint reads plain text in both themes; only the hatch keeps the knockout (a halo on a tint reads as an outline)
    const on = n.depth <= 1 && n.depth ? onFill(fl.tone) : { tone: 'text' as ChartTone, halo: fl.hatch };
    const room = cw - 16;
    if (hh > 24 && room > 24) {
      const s = fit(n.n.name, room, 12, 600);
      if (s.length > 2) {
        const v = fmtK(n.value);
        if (hh > 40) {
          k.piece.valueLabel(m.nodes, x + 9, y + hh / 2 - 3, s, { size: 'tick', tone: on.tone, halo: on.halo, fade: true, dl: STAGGER.late, title: s === n.n.name ? undefined : n.n.name });
          k.piece.valueLabel(m.nodes, x + 9, y + hh / 2 + 13, v, { size: 'tick', strong: false, tone: on.tone, halo: on.halo, fade: true, dl: STAGGER.late });
        } else k.piece.valueLabel(m.nodes, x + 9, y + hh / 2 + 4, s, { size: 'tick', tone: on.tone, halo: on.halo, fade: true, dl: STAGGER.late, title: s === n.n.name ? undefined : n.n.name });
      }
    }
  });
  k.caption = ICE_NOTE(z);
  k.start = 0;
}

export const sunburst: ChartSpec<HierarchyData> = {
  id: 'sunburst',
  name: 'Sunburst',
  use: 'Use it for a nested breakdown that people explore by zooming: rings for two or three levels, or the icicle layout (one column per level) for a deep hierarchy where every level needs a readable label.',
  accent: 'blue',
  variants: [['sunburst', 'Sunburst'], ['icicle', 'Icicle']],
  summary: 'Time spent in the product by area and feature, 1,260 hours this week. Docs takes the largest share, mostly writing.',
  variantDemos: { icicle: { data: ICICLE_DEMO, summary: 'Docs site pageviews by section, 201k this month. Docs takes 79k, led by the getting-started guide.' } },
  height: (w, _d, variant) => Math.round(variant === 'icicle' ? clamp(w * 0.7, 280, 400) : clamp(w * 0.9, 280, 420)),
  legend: (_v, d) => hierLegend(d),
  demo: HIER_DEMO,
  table: hierTable,
  build(k, ctx) {
    if (ctx.variant === 'icicle') return buildIcicle(k, ctx);
    const { data: d, w, h, folded } = ctx;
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
    disc(k, centre.nodes, cx, cy, r0 - 2, 't1');
    // Centre text: cut to the chord of the hole where each line sits.
    const cn = fit(z.n.name, chordW(r0 - 2, 8), 12, 600);
    if (cn) titleLabel(k, centre.nodes, cx, cy - 4, cn, { full: z.n.name, anchor: 'middle' });
    const cv = fit(`${fmtInt(z.value)} ${d.short}`.trim(), chordW(r0 - 2, 14));
    if (cv) tickLabel(k, centre.nodes, cx, cy + 12, cv, { full: `${fmtInt(z.value)} ${d.short}`.trim(), anchor: 'middle' });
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
      m.nodes.push({ t: 'path', d: sector(cx, cy, ri, ro, a0, a1 - 0.0005), fill: fl.fill, fillOpacity: fl.opacity, ring: true, fade: true, dl: stagger(rd * 2, { step: 'wide' }) });
      const rm = (ri + ro) / 2;
      const am = (a0 + a1) / 2;
      const len = (a1 - a0) * rm;
      if (bw < 18) return;
      // a soft tint reads plain text in both themes; only the hatch keeps the knockout (a halo on a tint reads as an outline)
      const on = n.depth <= 1 ? onFill(fl.tone) : { tone: 'text' as ChartTone, halo: fl.hatch };
      const [x, y] = pt(cx, cy, rm, am);
      // Along the ring when the arc is long enough, across it (out from the centre) when the ring is deeper than the arc is long;
      // either way the name is cut to its segment so it never spills over a neighbour.
      // A straight run of text along a curved ring leaves it at the ends: keep it inside the ring's thickness.
      const sag = Math.max(0, (bw - 14) / 2);
      const along = Math.min(len - 10, 2 * Math.sqrt(Math.max(0, 2 * rm * sag - sag * sag)));
      const across = a1 - a0 > 0.2 ? bw - 8 : 0;
      const radial = across > along;
      const room = radial ? across : along;
      const s = room >= 26 ? fit(n.n.name, room, 12, 600) : '';
      // a label that would be cut to a few letters is hidden: the segment is too small for it (the name stays in its value card)
      if (s.length > 2 && (s === n.n.name || (room >= 48 && s.length >= 5))) {
        let deg = (am * 180) / Math.PI - (radial ? 90 : 0);
        if (radial ? am > Math.PI : am > Math.PI / 2 && am < Math.PI * 1.5) deg += 180;
        k.piece.axisLabel(m.nodes, x, y + 4, s, { anchor: 'middle', kind: 'ttl', tone: on.tone, halo: on.halo, rot: r2(deg), fade: true, dl: STAGGER.late, title: s === n.n.name ? undefined : n.n.name });
      }
    });
    k.caption = HIER_NOTE(z);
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
    const labs: { l: string; v: string; c: number; line: number; mid: number; bw: number }[] = [];
    let cx0 = gl;
    d.columns.forEach((c) => {
      const cw = (pw * c.size) / tot;
      const l = cw > measure(c.label) * 1.1 + 8 ? c.label : fit(c.short, 64);
      const v = money(c.size, d.prefix);
      const bw = Math.max(measure(l), measure(v)) * 1.1;
      labs.push({ l, v, c: clamp(cx0 + cw / 2, gl + bw / 2, w - bw / 2), line: 0, mid: cx0 + cw / 2, bw });
      cx0 += cw;
    });
    // Squeezed neighbours slide apart (from the right edge inwards) before any label drops to a second row.
    for (let i = labs.length - 2; i >= 0; i--) {
      const a = labs[i]!;
      const b = labs[i + 1]!;
      const maxC = b.c - b.bw / 2 - 8 - a.bw / 2;
      if (a.c > maxC && maxC >= gl + a.bw / 2) a.c = maxC;
    }
    labs.forEach((L) => {
      let r = 0;
      while (rowEnd[r] != null && rowEnd[r]! > L.c - L.bw / 2 - 8) r++;
      rowEnd[r] = L.c + L.bw / 2;
      L.line = r;
    });
    const rows = rowEnd.length;
    const gb = 36 + (rows - 1) * 34;
    const top = 8;
    const ph = h - gb - top;
    const hat = k.piece.texture('hatch', 'acc', { strength: 'soft', look: 'light' });
    const fills: ChartMarkFill[] = ['acc', 'acct', 'n2', hat];
    [0, 0.5, 1].forEach((t) => {
      const y = top + ph - ph * t;
      k.hgrid(gl, w, y, t === 0);
      tickLabel(k, k.bg, gl - 8, Math.round(y) + 4, pct(t), { anchor: 'end' });
    });
    let x = gl;
    d.columns.forEach((c, ci) => {
      const cw = (pw * c.size) / tot;
      let yb = top + ph;
      d.shares[ci]!.forEach((s, si) => {
        const hh = ph * s;
        const tone = MEKKO_TONES[si % 4]!;
        const m = k.mark(d.segments[si]!, { title: `${c.label} · ${d.segments[si]!}`, rows: [sw(si === 3 ? hat : tone, 'Share of region', pct(s)), row('Revenue', money(c.size * s, d.prefix)), row('Region size', money(c.size, d.prefix))] });
        k.piece.bar(m.nodes, x, yb - hh, x + cw, yb, { end: si === d.segments.length - 1 ? 't' : 'n', role: 'segment', tone, fill: fills[si % 4]!, fade: true, dl: stagger(ci, { step: 'wide' }) });
        const l = pct(s);
        const lw = measure(l, 12, 600);
        const on = si === 3 ? { tone: 'text' as ChartTone, halo: true } : onFill(tone);
        if (cw > lw + 10 && hh > 20) k.piece.valueLabel(m.nodes, x + cw / 2, yb - hh / 2 + 4, l, { anchor: 'middle', size: 'tick', tone: on.tone, halo: on.halo, fade: true, dl: STAGGER.late });
        // A column too narrow for the figure across reads it upwards, when the segment is tall enough.
        else if (cw >= 16 && hh > lw + 8) k.piece.valueLabel(m.nodes, x + cw / 2, yb - hh / 2 + 4, l, { anchor: 'middle', size: 'tick', tone: on.tone, halo: on.halo, rot: -90, fade: true, dl: STAGGER.late });
        yb -= hh;
      });
      const L = labs[ci]!;
      const ly = top + ph + 12 + L.line * 34;
      if (L.line) k.piece.seriesLine(k.bg, `M${r2(L.mid)},${top + ph + 3}L${r2(L.mid)},${r2(ly - 10)}L${r2(L.c)},${r2(ly - 10)}L${r2(L.c)},${r2(ly - 8)}`, { tone: 't1', width: 'hair', draw: false });
      tickLabel(k, k.bg, L.c, ly + 4, L.l, { anchor: 'middle' });
      catLabel(k, k.bg, L.c, ly + 19, L.v, { anchor: 'middle' });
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
  /** Value at the end of the wells (the outer ring). */
  max: number;
  /** Values at the guide rings (the first is drawn as a dashed ring; every value is named on a soft badge). */
  rings: number[];
  items: { label: string; value: number }[];
  /**
   * A soft texture inside the month fills, for print and colour-blind readers
   * (never on the wells): `season` gives each quarter its own (hatch, dot,
   * tick, hatch the other way), `one` one hatch on every month, `off` none.
   * Default `season`.
   */
  patterns?: 'season' | 'one' | 'off' | undefined;
}
/** The texture of each quarter of the year (season patterns). */
const SEASON_TEXTURES = [['hatch', 45], ['dot', 0], ['tick', 0], ['hatch', -45]] as const;
const polarArea: ChartSpec<PolarData> = {
  id: 'polar-area',
  name: 'Nightingale / polar area',
  use: 'Use it for a cyclical breakdown, such as months, where the season is the story.',
  accent: 'blue',
  summary: 'Average monthly rainfall in Bergen, 2,250 mm a year. September is the wettest month at 283 mm, May the driest at 106 mm.',
  height: (w) => Math.round(clamp(w * 0.86, 280, 380)),
  demo: { caption: 'Average monthly rainfall in Bergen', unit: 'mm', max: 300, rings: [150, 300], items: [['Jan', 190], ['Feb', 152], ['Mar', 170], ['Apr', 114], ['May', 106], ['Jun', 132], ['Jul', 148], ['Aug', 190], ['Sep', 283], ['Oct', 271], ['Nov', 259], ['Dec', 235]].map(([label, value]) => ({ label: label as string, value: value as number })) },
  table: (d) => {
    const total = sum(d.items.map((i) => i.value));
    return { caption: d.caption, columns: ['Month', 'Rainfall', 'Of the year'], rows: d.items.map((i) => [i.label, `${i.value} ${d.unit}`, pct(i.value / total, 1)]) };
  },
  build(k, { data: d, w, h }) {
    const n = d.items.length;
    const cx = w / 2;
    const cy = h / 2;
    // Room for the month names beside the circle: as wide as the longest needs, up to a fifth of the card.
    const reserve = clamp(Math.max(...d.items.map((i) => measure(i.label) + 14)), 22, w * 0.22);
    const R = Math.min(h / 2 - 22, w / 2 - reserve);
    const sl = TAU / n;
    const total = sum(d.items.map((i) => i.value));
    const avg = total / n;
    const topI = d.items.reduce((b, x, j) => (x.value > d.items[b]!.value ? j : b), 0);
    const lowI = d.items.reduce((b, x, j) => (x.value < d.items[b]!.value ? j : b), 0);
    // Wells: every month a soft well out to the max (radius md); the month fills it from the hole, `inset` inside, radius sm (8 = 4 + 4, concentric).
    const r0 = Math.min(WEDGE.hole, R * 0.2);
    const ins = WEDGE.inset;
    const rIn = r0 + ins;
    const rOut = R - ins;
    const at = (v: number) => rIn + (rOut - rIn) * Math.sqrt(clamp(v / d.max, 0, 1));
    // Guide rings inside the max are named on badges (no ring line: the wells would only show it as dots in the gaps); the max is the end of the wells.
    const guide = d.rings.filter((v) => v < d.max);
    const every = R < 90 ? 3 : R < 130 ? 2 : 1;
    const named: Box[] = [];
    d.items.forEach((it, i) => {
      const a0 = i * sl;
      const a1 = a0 + sl;
      const top = i === topI;
      const tone: ChartTone = top ? 'acc' : 'n3';
      const diff = Math.round(it.value - avg);
      const m = k.mark(it.label, {
        title: it.label,
        rows: [sw(tone, 'Rainfall', `${it.value} ${d.unit}`), row('Of the year', pct(it.value / total, 1)), row('vs average', `${diff >= 0 ? '+' : '−'}${Math.abs(diff)} ${d.unit}`)],
      });
      if (top) m.tip.badge = { label: 'Highest', tone: 'brand' };
      else if (i === lowI) m.tip.badge = { label: 'Lowest', tone: 'neutral' };
      m.nodes.push({ t: 'path', d: softSector(cx, cy, r0, R, a0, a1, WEDGE.gap, RADIUS.md), fill: 'wash' });
      const r = at(it.value);
      const fill = softSector(cx, cy, rIn, Math.max(r, rIn + 2), a0, a1, WEDGE.gap + ins * 2, RADIUS.sm);
      if (fill) {
        m.nodes.push({ t: 'path', d: fill, fill: tone, fade: true, dl: stagger(i) });
        const pat = d.patterns ?? 'one';
        // the highlighted month stays solid, so its value reads cleanly
        if (pat !== 'off' && !top) {
          const [name, angle] = pat === 'one' ? SEASON_TEXTURES[0] : SEASON_TEXTURES[Math.floor((i * 4) / n) % 4]!;
          m.nodes.push({ t: 'path', d: fill, fill: k.piece.texture(name, 'card', { strength: 'faint', ground: false, look: 'light', angle: name === 'hatch' ? angle : undefined }), fade: true, dl: stagger(i) });
        }
      }
      if (top) {
        const [x, y] = pt(cx, cy, rIn + (r - rIn) * 0.6, a0 + sl / 2);
        const s = `${it.value} ${d.unit}`;
        if ((rIn + (r - rIn) * 0.6) * (sl - 0.1) > measure(s, 12, 600) * 0.7) k.piece.valueLabel(m.nodes, x, y + 4, s, { anchor: 'middle', size: 'tick', tone: 'onAcc', fade: true, dl: STAGGER.late });
      }
      if (i % every === 0) {
        // Beside the circle on its right and left (reading out from it), centred above and below; cut to the room before the card edge.
        const am = a0 + sl / 2;
        const [x, y] = pt(cx, cy, R + 10, am);
        const side = Math.sin(am);
        const an = side > 0.3 ? 'start' : side < -0.3 ? 'end' : 'middle';
        const room = an === 'start' ? w - x - 2 : an === 'end' ? x - 2 : Math.min(2 * (R + 10) * Math.sin(sl / 2) * every - 6, 2 * Math.min(x, w - x) - 4);
        const text = fit(it.label, room);
        if (text) {
          tickLabel(k, k.fg, x, y + 4, text, { full: it.label, anchor: an });
          named.push(textBox(x, y + 4, measure(text), an));
        }
      }
    });
    // The scale sits on the chart: a soft badge on each guide ring and at the end of the wells, down the 6 o'clock seam.
    if (R >= 60) {
      const badges = [...guide.map((v) => ({ y: cy + at(v), s: fmtTrim(String(v)) })), { y: cy + R - 13, s: `${fmtTrim(String(d.max))} ${d.unit}` }];
      badges.forEach((b, i) => {
        if (i && b.y - badges[i - 1]!.y < 26) return;
        k.piece.badge(k.fg, cx, b.y, b.s, { tone: 'neutral' });
      });
    }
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
  marimekko,
  'polar-area': polarArea,
} as const;
