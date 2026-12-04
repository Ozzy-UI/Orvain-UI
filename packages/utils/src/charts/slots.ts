import { fmtInt } from './kit';
import type { ChartSpec } from './spec';
import type { ChartNode, ChartTone } from './scene';
import { curveD, r2, sw, type P } from './trendlib';

/**
 * Inline slots: one quiet chart sized to sit inside a metric card (line, ticks,
 * meter, progress). Same engine as the other charts, so they carry the same
 * value card, keyboard model, hidden table and textures.
 */

export type SlotFormat = 'number' | 'usd' | 'ms';
const fmtSlot = (f: SlotFormat | undefined, v: number) => (f === 'usd' ? `$${fmtInt(v)}` : f === 'ms' ? `${Math.round(v)}ms` : fmtInt(v));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------- line ---------- */
export interface SlotLineData {
  caption: string;
  /** What the values are ("Revenue"). */
  series: string;
  format?: SlotFormat | undefined;
  points: { label: string; value: number }[];
}
function slotLineDemo(): SlotLineData {
  const v = [1310, 1360, 1290, 1420, 1480, 1450, 1390, 1530, 1600, 1560, 1470, 1640, 1710, 1690, 1620, 1760, 1830, 1790, 1720, 1860, 1920, 1880, 1810, 1950, 2010, 1970, 1900, 2040, 2100, 2160];
  return { caption: 'Revenue per day, last 30 days', series: 'Revenue', format: 'usd', points: v.map((value, i) => ({ label: `${i + 10 > 31 ? i - 21 : i + 10} ${i + 10 > 31 ? 'Nov' : 'Oct'}`, value })) };
}
const slotLine: ChartSpec<SlotLineData> = {
  id: 'slot-line',
  name: 'Slot line',
  use: 'Use it inside a metric card for the shape of one measure over time.',
  accent: 'blue',
  variants: [['line', 'Line'], ['fill', 'Tick fill'], ['label', 'Tick fill with value']],
  summary: 'Revenue per day over 30 days, rising from $1,310 to $2,160.',
  height: (_w, _d) => 72,
  demo: slotLineDemo(),
  table: (d) => ({ caption: d.caption, columns: ['Day', d.series], rows: d.points.map((p) => [p.label, fmtSlot(d.format, p.value)]) }),
  build(k, { data: d, w, h, variant }) {
    const D = d.points;
    const n = D.length;
    const fill = variant !== 'line';
    const label = variant === 'label';
    const L = 2;
    const R = 7;
    const Tp = label ? 22 : 8;
    const B = fill ? 0 : 6;
    const vals = D.map((p) => p.value);
    let mn = Math.min(...vals);
    let mx = Math.max(...vals);
    const spn = mx - mn || 1;
    mn -= spn * 0.12;
    mx += spn * 0.08;
    const x = (i: number) => L + (i * (w - L - R)) / (n - 1);
    const y = (v: number) => Tp + (h - Tp - B - (fill ? 8 : 0)) * (1 - (v - mn) / (mx - mn));
    const P_: P[] = D.map((p, i) => [x(i), y(p.value)]);
    if (fill) {
      const ticks: ChartNode[] = [];
      for (let px = L; px <= w - R; px += 4) {
        const t = (px - L) / ((w - L - R) / (n - 1));
        const i0 = Math.min(n - 2, Math.floor(t));
        const yy = P_[i0]![1] + (P_[i0 + 1]![1] - P_[i0]![1]) * (t - i0);
        ticks.push({ t: 'rect', x: r2(px - 0.75), y: r2(yy + 5), w: 1.5, h: r2(Math.max(0, h - yy - 5)), r: 0.75, fill: 't1' });
      }
      k.bg.push({ t: 'g', children: ticks, fade: true, dl: 200 });
    }
    k.bg.push({ t: 'path', d: curveD(P_), stroke: 'acc', sw: 2, draw: true });
    const lx = x(n - 1);
    const ly = y(D[n - 1]!.value);
    k.latest(lx, ly, { ...(fill ? { base: h } : {}), ...(label ? { label: fmtSlot(d.format, D[n - 1]!.value), lx: lx + 4, ly: Math.max(12, ly - 12), anchor: 'end' as const } : {}), dl: 800 });
    D.forEach((p, i) => {
      const m = k.mark('v', { title: p.label, rows: [sw('acc', d.series, fmtSlot(d.format, p.value))] });
      m.x = x(i);
      m.y = y(p.value);
      m.dots = [{ x: x(i), y: y(p.value), tone: 'acc' }];
    });
    const marks = k.marks;
    k.pick = (px, py) => {
      if (py < -8 || py > h + 8 || px < -8 || px > w + 8) return -1;
      let bi = 0;
      let bd = Infinity;
      marks.forEach((m, i) => {
        const dd = Math.abs(m.x! - px);
        if (dd < bd) {
          bd = dd;
          bi = i;
        }
      });
      return bi;
    };
    k.start = n - 1;
  },
};

/* ---------- ticks ---------- */
export interface SlotTicksData {
  caption: string;
  series: string;
  format?: SlotFormat | undefined;
  /** Highest value on the scale (default: the highest value plus 8%). */
  max?: number | undefined;
  /** A dotted line with a label (an SLO). */
  threshold?: { value: number; label: string } | undefined;
  values: { label: string; value: number }[];
}
function slotTicksDemo(): SlotTicksData {
  const v = [196, 204, 188, 176, 182, 214, 238, 252, 246, 228, 212, 205, 198, 190, 187, 192, 201, 219, 233, 241, 226, 207, 191, 184];
  return { caption: 'P95 latency per hour, last 24 hours', series: 'P95', format: 'ms', max: 300, threshold: { value: 250, label: 'SLO 250ms' }, values: v.map((value, i) => ({ label: `${String((i + 10) % 24).padStart(2, '0')}:00`, value })) };
}
const slotTicks: ChartSpec<SlotTicksData> = {
  id: 'slot-ticks',
  name: 'Slot ticks',
  use: 'Use it inside a metric card for many small values against one threshold.',
  accent: 'purple',
  summary: 'P95 latency per hour over 24 hours, between 176ms and 252ms, against a 250ms SLO.',
  height: () => 64,
  demo: slotTicksDemo(),
  table: (d) => ({ caption: d.caption, columns: ['Hour', d.series], rows: d.values.map((p) => [p.label, fmtSlot(d.format, p.value)]) }),
  build(k, { data: d, w, h }) {
    const V = d.values;
    const n = V.length;
    const Tp = d.threshold ? 14 : 2;
    const band = w / n;
    const tw = clamp(band * 0.5, 1.5, 3);
    const max = d.max ?? Math.max(...V.map((p) => p.value)) * 1.08;
    const y = (v: number) => Tp + (h - Tp) * (1 - v / max);
    V.forEach((p, i) => {
      const cx = band * (i + 0.5);
      const top = Math.min(y(p.value), h - 2);
      const tone: ChartTone = i === n - 1 ? 'acc' : 't2';
      const m = k.mark('v', { title: p.label, rows: [sw(i === n - 1 ? 'acc' : 't3', d.series, fmtSlot(d.format, p.value))] }, [cx - band / 2, 0, band, h]);
      m.nodes.push({ t: 'rect', x: r2(cx - tw / 2), y: r2(top), w: r2(tw), h: r2(h - top), r: tw / 2, fill: tone, grow: 'y', dl: i * 14 });
      m.x = cx;
      m.y = top;
    });
    if (d.threshold) {
      const ty = y(d.threshold.value);
      k.line(k.bg, 0, ty, w, ty, 'drop');
      k.text(k.bg, w, ty - 5, d.threshold.label, { anchor: 'end' });
    }
    k.start = n - 1;
  },
};

/* ---------- meter ---------- */
export interface SlotMeterData {
  caption: string;
  /** Share used, 0 to 100. */
  value: number;
  used: string;
  free: string;
  /** A target mark, 0 to 100. */
  target?: number | undefined;
  /** The name of what is shared ("Share"). */
  measure?: string | undefined;
  /** Words for the target mark instead of "Target 60%" ("limit 3%"). */
  targetLabel?: string | undefined;
  /** Labels under the two ends of the meter ("0%", "5%"). */
  ends?: [string, string] | undefined;
}
const slotMeter: ChartSpec<SlotMeterData> = {
  id: 'slot-meter',
  name: 'Slot meter',
  use: 'Use it inside a metric card for a share of a whole, with an optional target.',
  accent: 'orange',
  summary: 'Seats active this week: 58% of seats, against a target of 80%.',
  height: (_w, d) => (d.target != null ? 46 : 30),
  demo: { caption: 'Seats active this week', value: 58, used: 'Active', free: 'Inactive', target: 80 },
  table: (d) => ({ caption: d.caption, columns: ['Part', d.measure ?? 'Share'], rows: [[d.used, `${d.value}%`], [d.free, `${100 - d.value}%`]] }),
  build(k, { data: d, w, h }) {
    const tw = 4;
    const gp = 3;
    const n = Math.floor((w + gp) / (tw + gp));
    const sp = (w - tw) / (n - 1);
    const fill = Math.round((n * d.value) / 100);
    const top = d.target != null ? 6 : 0;
    const m0 = k.mark('used', { title: d.used, rows: [sw('acc', d.measure ?? 'Share', `${d.value}%`)] }, [0, top, Math.max(0, fill * sp), 24]);
    const m1 = k.mark('free', { title: d.free, rows: [sw('t2', d.measure ?? 'Share', `${100 - d.value}%`)] }, [fill * sp, top, w - fill * sp, 24]);
    for (let i = 0; i < n; i++) {
      const on = i < fill;
      (on ? m0 : m1).nodes.push({ t: 'rect', x: r2(i * sp), y: top, w: tw, h: 24, r: 2, fill: on ? 'acc' : 't1', fade: on ? true : undefined, dl: on ? i * 10 : undefined });
    }
    m0.x = (Math.max(0, fill - 1) * sp) / 2;
    m0.y = top;
    m1.x = fill * sp + (w - fill * sp) / 2;
    m1.y = top;
    if (d.target != null) {
      const tx = (d.target / 100) * w;
      k.bg.push({ t: 'rect', x: r2(tx - 1), y: 0, w: 2, h: 36, r: 1, fill: 'ink' });
      const s = d.targetLabel ?? `Target ${d.target}%`;
      k.text(k.bg, tx > w * 0.6 ? tx - 6 : tx + 6, h - 1, s, { anchor: tx > w * 0.6 ? 'end' : 'start' });
    }
    if (d.ends) {
      k.text(k.bg, 0, h - 1, d.ends[0]);
      k.text(k.bg, w, h - 1, d.ends[1], { anchor: 'end' });
    }
    k.start = 0;
  },
};

/* ---------- progress ---------- */
export interface SlotProgressData {
  caption: string;
  /** Done so far, 0 to 100. */
  value: number;
  /** Forecast by the end of the period, 0 to 100. */
  forecast?: number | undefined;
  done: string;
  forecastLabel?: string | undefined;
  /** Text above the ends of the bar. */
  labels?: [string, string] | undefined;
}
const slotProgress: ChartSpec<SlotProgressData> = {
  id: 'slot-progress',
  name: 'Slot progress',
  use: 'Use it inside a metric card for progress to a goal, with a hatched forecast.',
  accent: 'blue',
  summary: 'Quarterly sales target: 64% closed, forecast to reach 86%.',
  height: () => 26,
  demo: { caption: 'Quarterly sales target', value: 64, forecast: 86, done: 'Closed', forecastLabel: 'Forecast', labels: ['$1.28M closed', '$2M target'] },
  table: (d) => ({ caption: d.caption, columns: ['Part', 'Share'], rows: [[d.done, `${d.value}%`], ...(d.forecast != null ? [[d.forecastLabel ?? 'Forecast', `${d.forecast}%`]] : []), ['Remaining', `${100 - (d.forecast ?? d.value)}%`]] }),
  build(k, { data: d, w, h }) {
    const bh = 8;
    const y0 = h - bh;
    const end = d.forecast ?? d.value;
    const mDone = k.mark('done', { title: d.done, rows: [sw('acc', 'Share', `${d.value}%`)] }, [0, y0 - 4, Math.max(8, (d.value / 100) * w), bh + 8]);
    let mFc;
    if (d.forecast != null) mFc = k.mark('forecast', { title: d.forecastLabel ?? 'Forecast', rows: [sw('acc', 'By period end', `${d.forecast}%`)] }, [(d.value / 100) * w, y0 - 4, ((d.forecast - d.value) / 100) * w, bh + 8]);
    const mRest = k.mark('rest', { title: 'Remaining', rows: [sw('t2', 'Share', `${100 - end}%`)] }, [(end / 100) * w, y0 - 4, ((100 - end) / 100) * w, bh + 8]);
    k.bg.push({ t: 'rect', x: 0, y: y0, w, h: bh, r: 4, fill: 't1' });
    if (mFc) mFc.nodes.push({ t: 'rect', x: 0, y: y0, w: r2(((d.forecast ?? 0) / 100) * w), h: bh, r: 4, fill: k.hatch('acc', 4, 1.2, 0.07), grow: 'x', dl: 300 });
    mDone.nodes.push({ t: 'rect', x: 0, y: y0, w: r2(Math.max(8, (d.value / 100) * w)), h: bh, r: 4, fill: 'acc', grow: 'x' });
    mDone.x = (d.value / 200) * w;
    mDone.y = y0;
    if (mFc) {
      mFc.x = ((d.value + (d.forecast ?? 0)) / 200) * w;
      mFc.y = y0;
    }
    mRest.x = w - (w - (end / 100) * w) / 2;
    mRest.y = y0;
    if (d.labels) {
      k.text(k.bg, 0, 10, d.labels[0]);
      k.text(k.bg, w, 10, d.labels[1], { anchor: 'end' });
    }
    k.start = 0;
  },
};

export const slotCharts = {
  'slot-line': slotLine,
  'slot-ticks': slotTicks,
  'slot-meter': slotMeter,
  'slot-progress': slotProgress,
} as const;
