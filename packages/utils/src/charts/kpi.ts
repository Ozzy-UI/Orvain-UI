import { measure } from './kit';
import { type ChartSpec } from './spec';
import type { ChartMarkFill, ChartNode, ChartTipRow } from './scene';
import { curveD, MON, r2 } from './trendlib';
import { BADGE, STAGGER, stagger, type ChartStroke } from './constants';
import { rowDelay } from './trends';

/**
 * Four charts the KPI metric blocks lean on: bars that diverge around zero with a net line,
 * a ring of radial ticks, a latency line against its limit with a request strip, and a tick
 * meter on a fixed scale with a peak and a limit. Same engine, value card, keyboard model and
 * hidden table as the rest of the library.
 */

const sw = (swatch: ChartMarkFill, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const row = (label: string, value: string): ChartTipRow => ({ label, value });

/* ====================================================================
 * Net bars: money in above zero, money out below, a net line across
 * ==================================================================== */
export interface NetBarsData {
  caption: string;
  /** Prefix and suffix of a value ("$" and "k"). */
  unit: { prefix: string; suffix: string };
  /** Month labels; a month with no values yet is an empty future month. */
  categories: string[];
  /** Period named in the tooltip title ("2026"). */
  period: string;
  upLabel: string;
  downLabel: string;
  netLabel: string;
  /** Distance of the top and bottom of the axis from zero. */
  max: number;
  up: (number | null)[];
  down: (number | null)[];
}
const signed = (v: number, u: NetBarsData['unit']) => `${v < 0 ? '−' : v > 0 ? '+' : ''}${u.prefix}${Math.abs(v)}${u.suffix}`;
const netBars: ChartSpec<NetBarsData> = {
  id: 'net-bars',
  name: 'Net bars',
  use: 'Use it for what came in against what went out, month by month, with the balance across.',
  accent: 'blue',
  summary: 'Money in above the zero line and money out below it for each month, with the net balance as a line.',
  height: (w) => (w < 420 ? 230 : 250),
  legend: (_v, d) => [
    { key: 'up', label: d.upLabel, tone: 'acc', texture: 'solid' },
    { key: 'down', label: d.downLabel, tone: 't2', texture: 'solid' },
    { key: 'net', label: d.netLabel, tone: 'ink', texture: 'ring' },
  ],
  demo: {
    caption: 'Cash flow per month, 2026 ($k)',
    unit: { prefix: '$', suffix: 'k' },
    categories: MON,
    period: '2026',
    upLabel: 'Money in',
    downLabel: 'Money out',
    netLabel: 'Net',
    max: 160,
    up: [118, 124, 131, 127, 139, 142, 136, 148, 151, 157, null, null],
    down: [104, 109, 121, 133, 126, 128, 141, 132, 135, 138, null, null],
  },
  table: (d) => ({
    caption: d.caption,
    columns: ['Month', d.upLabel, d.downLabel, d.netLabel],
    rows: d.categories.map((c, i) => (d.up[i] == null ? [c, '–', '–', '–'] : [c, `${d.unit.prefix}${d.up[i]}${d.unit.suffix}`, `${d.unit.prefix}${d.down[i]}${d.unit.suffix}`, signed(d.up[i]! - d.down[i]!, d.unit)])),
  }),
  build(k, { data: d, w, h }) {
    const L = 52;
    const R = 2;
    const T = 10;
    const B = 24;
    const pw = w - L - R;
    const ph = h - T - B;
    const zero = T + ph / 2;
    const y = (v: number) => zero - (v / d.max) * (ph / 2);
    [d.max, d.max / 2, 0, -d.max / 2, -d.max].forEach((v) => {
      if (v === 0) k.hgrid(L, w - R, zero, true);
      else k.hgrid(L, w - R, y(v));
      if (v === 0) k.piece.valueLabel(k.bg, L - 8, Math.round(y(v)) + 4, '0', { size: 'tick', anchor: 'end' });
      else k.piece.axisLabel(k.bg, L - 8, Math.round(y(v)) + 4, signed(v, d.unit), { anchor: 'end' });
    });
    const n = d.categories.length;
    const band = pw / n;
    const bw = Math.min(band * 0.46, 20);
    const net: [number, number][] = [];
    d.categories.forEach((c, i) => {
      const cx = L + band * (i + 0.5);
      k.piece.axisLabel(k.bg, cx, h - 6, band < 30 ? c[0]! : c, { anchor: 'middle' });
      const up = d.up[i];
      const down = d.down[i];
      if (up == null || down == null) {
        k.piece.point(k.bg, cx, zero, { tone: 't2', size: 'sm' });
        return;
      }
      const diff = up - down;
      const m = k.mark('month', { title: `${c} ${d.period}`, rows: [sw('acc', d.upLabel, `${d.unit.prefix}${up}${d.unit.suffix}`), sw('t2', d.downLabel, `${d.unit.prefix}${down}${d.unit.suffix}`), sw('ink', d.netLabel, signed(diff, d.unit))] }, [cx - band / 2, T, band, ph]);
      k.piece.bar(m.nodes, cx - bw / 2, y(up), cx + bw / 2, zero - 1, { end: 't', tone: 'acc', grow: 'y', dl: stagger(i), series: 'up' });
      k.piece.bar(m.nodes, cx - bw / 2, zero + 1, cx + bw / 2, y(-down), { end: 'b', tone: 't2', grow: 'yneg', dl: stagger(i, { from: STAGGER.base * 2 }), series: 'down' });
      m.x = cx;
      m.y = y(up);
      net.push([cx, y(diff)]);
    });
    const line: ChartNode[] = [];
    if (net.length > 1) k.piece.seriesLine(line, `M${net.map((p) => `${r2(p[0])} ${r2(p[1])}`).join('L')}`, { tone: 'ink', width: 'mark', draw: false, series: 'net' });
    net.forEach((p) => k.piece.point(line, p[0], p[1], { tone: 'ink', kind: 'hollow', series: 'net' }));
    k.fg.push({ t: 'g', children: line, fade: true, dl: STAGGER.late });
    const marks = k.marks;
    k.pick = (px, py) => {
      if (px < L - 8 || px > w || py < T - 8 || py > h) return -1;
      let bi = 0;
      let bd = Infinity;
      marks.forEach((mm, i) => {
        const dd = Math.abs(mm.x! - px);
        if (dd < bd) {
          bd = dd;
          bi = i;
        }
      });
      return bi;
    };
    k.dim = true;
    k.start = marks.length - 1;
  },
};

/* ====================================================================
 * Tick ring: a circle of radial ticks, one tick per point
 * ==================================================================== */
export interface TickRingData {
  caption: string;
  /** The parts the total is built from; each fills as many ticks as it has points. */
  parts: { key: string; name: string; got: number; of: number }[];
  /** Text under the number in the middle ("Q4 2026 to date"). */
  sub: string;
  /** Ends of the number ("/100"). */
  suffix: string;
}
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const ringR = (w: number) => Math.min(w / 2 - 6, 112);
const tickRing: ChartSpec<TickRingData> = {
  id: 'tick-ring',
  name: 'Tick ring',
  use: 'Use it for a score out of a total that is built from parts.',
  accent: 'green',
  summary: 'Supplier score 80 out of 100: quality 26 of 30, delivery 21 of 25, communication 18 of 20, reliability 15 of 25.',
  height: (w) => Math.round(ringR(w) * 2 + 8),
  legend: (_v, d) => d.parts.map((p) => ({ label: `${p.name} ${p.got} / ${p.of}`, tone: 'acc' as const, texture: 'tick' as const, key: p.key })),
  demo: {
    caption: 'Supplier score by criterion',
    parts: [
      { key: 'quality', name: 'Quality', got: 26, of: 30 },
      { key: 'delivery', name: 'Delivery', got: 21, of: 25 },
      { key: 'communication', name: 'Communication', got: 18, of: 20 },
      { key: 'reliability', name: 'Reliability', got: 15, of: 25 },
    ],
    sub: 'Q4 2026 to date',
    suffix: '/100',
  },
  table: (d) => ({ caption: d.caption, columns: ['Criterion', 'Score'], rows: d.parts.map((p) => [p.name, `${p.got} / ${p.of}`]) }),
  build(k, { data: d, w }) {
    const R = ringR(w);
    const cx = w / 2;
    const cy = R + 4;
    const len = R * 0.17;
    const ri = R - len;
    const total = d.parts.reduce((a, p) => a + p.of, 0);
    const slots = total + 4;
    const step = 360 / slots;
    const sum = d.parts.reduce((a, p) => a + p.got, 0);
    const tw = Math.min(3, ((2 * Math.PI * R) / slots) * 0.42);
    const tickW: ChartStroke = tw >= 2.6 ? 'bold' : tw >= 1.75 ? 'line' : 'mark';
    let slot = 0;
    d.parts.forEach((p, pi) => {
      const pts: [number, number][] = [];
      const m = k.mark(p.key, { title: p.name, rows: [sw('acc', 'Score', `${p.got} / ${p.of}`), row('Share', `${Math.round((p.got / p.of) * 100)}%`)] });
      const first = slot;
      for (let q = 0; q < p.of; q++) {
        const a = (slot + 0.5) * step;
        const [x1, y1] = polar(cx, cy, ri, a);
        const [x2, y2] = polar(cx, cy, R, a);
        pts.push([x1, y1], [x2, y2]);
        k.piece.seriesLine(m.nodes, `M${r2(x1)},${r2(y1)}L${r2(x2)},${r2(y2)}`, { tone: q < p.got ? 'acc' : 't2', width: tickW, draw: false, fade: true, dl: stagger(pi * 8 + q * 0.3, { step: 'tight' }) });
        slot++;
      }
      slot++;
      const mid = polar(cx, cy, R - len / 2, (first + slot - 1) / 2 * step);
      m.x = mid[0];
      m.y = mid[1];
      const xs = pts.map((q) => q[0]);
      const ys = pts.map((q) => q[1]);
      m.hit = [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) - Math.min(...xs) + 4, Math.max(...ys) - Math.min(...ys) + 4];
    });
    k.piece.valueLabel(k.bg, cx, cy + 12, String(sum), { anchor: 'middle', size: 'big', suffix: d.suffix });
    k.piece.axisLabel(k.bg, cx, cy + 36, d.sub, { anchor: 'middle' });
    k.dim = true;
    k.columns = undefined;
    k.start = 0;
  },
};

/* ====================================================================
 * Limit line: a measure against its limit, with the traffic behind it
 * ==================================================================== */
export interface LimitLineData {
  caption: string;
  /** What the line measures ("Avg latency"). */
  series: string;
  /** Caption above the line instead of axis numbers ("Seconds"). */
  axis: string;
  /** Unit after a value in tooltips ("s"). */
  unit: string;
  /** Top of the scale. */
  max: number;
  limit: { value: number; label: string };
  /** Over-limit points get their own label in the key and the tooltip. */
  overLabel: string;
  points: { label: string; value: number; requests: number }[];
  requests: { label: string; unit: string };
  /** Labels under the first and last request tick ("15:00", "Now"). */
  ends: [string, string];
}
const hourLabel = (h: number) => `${String(h % 24).padStart(2, '0')}:00`;
export const limitLine: ChartSpec<LimitLineData> = {
  id: 'limit-line',
  name: 'Limit line',
  use: 'Use it for a response time against its limit, with the traffic behind it.',
  accent: 'green',
  summary: 'Average latency over the last 24 hours against a 2 second limit; two hours ran over. Requests per hour sit under the line.',
  height: () => 196,
  legend: (_v, d) => [
    { label: d.series, tone: 'acc', texture: 'line' },
    { label: `Over the ${d.limit.label} limit`, tone: 'orange', texture: 'solid' },
    { label: d.requests.label, tone: 't2', texture: 'tick' },
  ],
  demo: {
    caption: 'Average latency per hour, last 24 hours',
    series: 'Avg latency',
    axis: 'Seconds',
    unit: 's',
    max: 3,
    limit: { value: 2, label: '2s' },
    overLabel: 'Over limit',
    points: Array.from({ length: 24 }, (_, i) => ({
      label: i === 23 ? 'Now' : hourLabel(15 + i),
      value: i === 21 ? 2.3 : i === 22 ? 2.05 : 1.8 * (0.82 + 0.18 * Math.sin((i / 23) * Math.PI * 2 - 1)),
      requests: 2 + 3.2 * Math.exp(-(((i - 8) / 5) ** 2)) + 3.6 * Math.exp(-(((i - 20) / 4) ** 2)),
    })),
    requests: { label: 'Requests', unit: 'k' },
    ends: ['15:00', 'Now'],
  },
  table: (d) => ({ caption: d.caption, columns: ['Time', d.series, d.requests.label], rows: d.points.map((p) => [p.label, `${p.value.toFixed(2)}${d.unit}`, `${p.requests.toFixed(1)}${d.requests.unit}`]) }),
  build(k, { data: d, w }) {
    const n = d.points.length;
    const L = 2;
    // the limit badge sits in the right margin, clear of the line
    const badgeW = Math.ceil(measure(d.limit.label, BADGE.fontSize, 500)) + BADGE.paddingInline * 2;
    const R = Math.max(34, badgeW + 6);
    const lt = 20;
    const lb = 112;
    const s0 = 130;
    const s1 = 168;
    const pw = w - L - R;
    const x = (i: number) => L + (i * pw) / (n - 1);
    const y = (v: number) => lb - (v / d.max) * (lb - lt);
    k.hgrid(L, w - R, lb, false);
    k.piece.axisLabel(k.bg, 0, 10, d.axis);
    k.piece.axisLabel(k.bg, 0, s0 - 4, d.requests.label);
    // the limit: a dotted rule with a soft badge at the right
    const ly = Math.round(y(d.limit.value)) + 0.5;
    k.piece.rule(k.bg, { kind: 'limit', x1: L, y1: ly, x2: w - R + 2, y2: ly });
    k.piece.badge(k.bg, w, ly, d.limit.label, { tone: 'neutral', anchor: 'end', fade: false });
    const rmax = Math.max(...d.points.map((p) => p.requests));
    const pts: [number, number][] = d.points.map((p, i) => [x(i), y(p.value)]);
    d.points.forEach((p, i) => {
      const th = 4 + (p.requests / rmax) * (s1 - s0 - 4);
      const over = p.value > d.limit.value;
      const rows: ChartTipRow[] = [sw('acc', d.series, `${p.value.toFixed(2)}${d.unit}`), sw('t2', d.requests.label, `${p.requests.toFixed(1)}${d.requests.unit}`)];
      if (over) rows.push(row(d.overLabel, `+${(p.value - d.limit.value).toFixed(2)}${d.unit}`));
      const m = k.mark('v', { title: p.label, rows }, [x(i) - pw / n / 2, lt - 8, pw / n, s1 - lt + 8]);
      m.x = x(i);
      m.y = y(p.value);
      m.dots = [{ x: x(i), y: y(p.value), tone: 'acc' }];
      k.piece.bar(k.bg, x(i) - 1, s1 - th, x(i) + 1, s1, { tone: i === n - 1 ? 'acc' : 't2', radius: 'xs', grow: 'y', dl: rowDelay(i, n) });
    });
    k.piece.seriesLine(k.bg, curveD(pts));
    const dots: ChartNode[] = [];
    d.points.forEach((p, i) => {
      if (p.value > d.limit.value) k.piece.point(dots, x(i), y(p.value), { size: 'sm', state: 'over' });
    });
    k.fg.push({ t: 'g', children: dots, fade: true, dl: stagger(8, { step: 'wide' }) });
    k.piece.axisLabel(k.bg, x(0), s1 + 18, d.ends[0], { anchor: 'start' });
    k.piece.axisLabel(k.bg, x(n - 1), s1 + 18, d.ends[1], { anchor: 'end' });
    k.latest(x(n - 1), y(d.points[n - 1]!.value), { base: s1 });
    const marks = k.marks;
    k.pick = (px, py) => {
      if (px < L - 12 || px > w - R + 12 || py < 0 || py > s1 + 24) return -1;
      let bi = 0;
      let bd = Infinity;
      marks.forEach((mm, i) => {
        const dd = Math.abs(mm.x! - px);
        if (dd < bd) {
          bd = dd;
          bi = i;
        }
      });
      return bi;
    };
    k.piece.crosshair(0, s1);
    k.start = n - 1;
  },
};

/* ====================================================================
 * Scale meter: a reading on a fixed scale, with a peak, a limit and zones
 * ==================================================================== */
export interface ScaleMeterData {
  caption: string;
  /** What is measured ("Open office"). */
  name: string;
  unit: string;
  low: number;
  high: number;
  value: number;
  peak: { value: number; at: string };
  limit: number;
  /** Zones along the scale, low to high. */
  zones: { label: string; from: number; to: number }[];
  /** Scale values that get a label under the meter. */
  marks: number[];
  /** Words above the two ends of the scale ("Low", "High"). */
  ends: [string, string];
}
const scaleMeter: ChartSpec<ScaleMeterData> = {
  id: 'scale-meter',
  name: 'Scale meter',
  use: 'Use it for a live reading on a fixed scale, from low to high.',
  accent: 'green',
  summary: 'Open office: 40 dB now on a 30 to 120 dB scale, peak 58 dB at 11:20, exposure limit 85 dB.',
  height: () => 104,
  legend: (_v, d) => [
    { label: 'Level now', tone: 'acc', texture: 'tick' },
    { label: 'Peak, last hour', tone: 'ink', texture: 'line' },
    { label: `Exposure limit ${d.limit} ${d.unit}`, tone: 'ink', texture: 'dash' },
  ],
  demo: {
    caption: 'Noise level, open office',
    name: 'Open office',
    unit: 'dB',
    low: 30,
    high: 120,
    value: 40,
    peak: { value: 58, at: '11:20' },
    limit: 85,
    zones: [{ label: 'Quiet', from: 30, to: 55 }, { label: 'Moderate', from: 55, to: 85 }, { label: 'Loud', from: 85, to: 120 }],
    marks: [55, 85],
    ends: ['Low', 'High'],
  },
  table: (d) => ({ caption: d.caption, columns: ['Reading', 'Value'], rows: [['Now', `${d.value} ${d.unit}`], ['Peak, last hour', `${d.peak.value} ${d.unit} at ${d.peak.at}`], ['Limit', `${d.limit} ${d.unit}`]] }),
  build(k, { data: d, w }) {
    const tw = 4;
    const gp = 3;
    const n = Math.floor((w + gp) / (tw + gp));
    const sp = (w - tw) / (n - 1);
    const xv = (v: number) => ((v - d.low) / (d.high - d.low)) * (w - tw);
    const f = Math.round(((d.value - d.low) / (d.high - d.low)) * (n - 1));
    k.piece.axisLabel(k.bg, 0, 10, d.ends[0]);
    k.piece.axisLabel(k.bg, w, 10, d.ends[1], { anchor: 'end' });
    const m0 = k.mark('level', { title: `${d.name}, now`, rows: [sw('acc', 'Level', `${d.value} ${d.unit}`)] }, [0, 22, f * sp + tw, 40]);
    for (let i = 0; i < n; i++) k.piece.bar(m0.nodes, i * sp, 22, i * sp + tw, 62, { role: i <= f ? 'fill' : 'track', radius: 'xs', fade: i <= f ? true : undefined, dl: i <= f ? rowDelay(i, f + 1) : undefined });
    m0.x = (f * sp + tw) / 2;
    m0.y = 22;
    const px = xv(d.peak.value) + tw / 2;
    const m1 = k.mark('peak', { title: 'Peak in the last hour', rows: [sw('ink', d.peak.at, `${d.peak.value} ${d.unit}`)] }, [px - 5, 14, 10, 50]);
    k.piece.fillPath(m1.nodes, `M${r2(px - 4)} 14L${r2(px + 4)} 14L${r2(px)} 19Z`, { fill: 'ink' });
    k.piece.bar(m1.nodes, px - 1, 20, px + 1, 64, { tone: 'ink', radius: 'xs' });
    m1.x = px;
    m1.y = 14;
    const lx = xv(d.limit) + tw / 2;
    const headroom = d.limit - d.value;
    const m2 = k.mark('limit', { title: 'Exposure limit', rows: [sw('ink', 'Limit', `${d.limit} ${d.unit}`), row('Headroom now', headroom > 0 ? `${headroom} ${d.unit}` : 'over')] }, [lx - 4, 18, 8, 48]);
    k.piece.rule(m2.nodes, { kind: 'limit', x1: lx, y1: 18, x2: lx, y2: 66 });
    m2.x = lx;
    m2.y = 18;
    k.piece.valueLabel(k.bg, 0, 80, String(d.low), { size: 'tick' });
    k.piece.valueLabel(k.bg, w, 80, String(d.high), { size: 'tick', anchor: 'end' });
    d.marks.forEach((v) => {
      const xx = xv(v) + tw / 2;
      k.piece.rule(k.bg, { kind: 'base', tone: 't3', x1: xx, y1: 66, x2: xx, y2: 70 });
      k.piece.axisLabel(k.bg, xx, 80, v === d.limit ? `${v} limit` : String(v), { anchor: 'middle' });
    });
    d.zones.forEach((z) => {
      const a = xv(z.from) + tw / 2;
      const b = xv(z.to) + tw / 2;
      const on = d.value >= z.from && d.value < z.to;
      if (on) k.piece.valueLabel(k.bg, (a + b) / 2, 98, z.label, { size: 'tick', anchor: 'middle' });
      else k.piece.axisLabel(k.bg, (a + b) / 2, 98, z.label, { anchor: 'middle' });
    });
    k.columns = undefined;
    k.dim = true;
    k.start = 0;
  },
};

export const kpiCharts = {
  'net-bars': netBars,
  'tick-ring': tickRing,
  'limit-line': limitLine,
  'scale-meter': scaleMeter,
} as const;
