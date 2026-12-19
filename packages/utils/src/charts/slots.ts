import { fmtInt } from './kit';
import type { ChartSpec } from './spec';
import { rowDelay } from './trends';
import { curveD, sw, type P } from './trendlib';
import { TEXT_SIZE, stagger } from './constants';
import type { ChartTone } from './scene';
import { fitText, rectBox, ruleSpots, textBox, tickLabel, type LabelBox } from './sceneLabels';
import { firstClear } from './labelFit';
import { measure } from './kit';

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
    // the tick fill under the line starts a little below it
    if (fill) k.piece.fillPath(k.bg, `${curveD(P_.map((p): P => [p[0], p[1] + 5]))}L${x(n - 1)},${h}L${x(0)},${h}Z`, { fill: k.piece.texture('tick', 't1', { ground: false }), fade: true, dl: stagger(1, { step: 'wide' }) });
    k.piece.seriesLine(k.bg, curveD(P_));
    const lx = x(n - 1);
    const ly = y(D[n - 1]!.value);
    k.latest(lx, ly, { ...(fill ? { base: h } : {}), ...(label ? { label: fmtSlot(d.format, D[n - 1]!.value), lx: lx + 4, ly: Math.max(12, ly - 12), anchor: 'end' as const } : {}) });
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
    const ticks: LabelBox[] = [];
    V.forEach((p, i) => {
      const cx = band * (i + 0.5);
      const top = Math.min(y(p.value), h - 2);
      ticks.push(rectBox(cx - tw / 2, top, cx + tw / 2, h));
      const tone: ChartTone = i === n - 1 ? 'acc' : 't2';
      const m = k.mark('v', { title: p.label, rows: [sw(i === n - 1 ? 'acc' : 't3', d.series, fmtSlot(d.format, p.value))] }, [cx - band / 2, 0, band, h]);
      k.piece.bar(m.nodes, cx - tw / 2, top, cx + tw / 2, h, { tone, radius: 'xs', grow: 'y', dl: rowDelay(i, n) });
      m.x = cx;
      m.y = top;
    });
    if (d.threshold) {
      // a slot is too short for a badge: the label stays plain text, on the rule where no tick crosses it,
      // else in the free band above the ticks (they never reach it) so a tick never runs through the words
      const ty = Math.round(y(d.threshold.value)) + 0.5;
      const lw = measure(d.threshold.label, TEXT_SIZE.tick);
      const spots = ruleSpots(ty, 0, w, d.threshold.label).map((q) => ({ ...q, box: textBox(q.x, q.y, lw, { anchor: q.anchor }) }));
      const clear = firstClear(spots, ticks, { x0: 0, y0: 0, x1: w, y1: h }, 2);
      k.piece.rule(k.bg, { kind: 'limit', x1: 0, y1: ty, x2: w, y2: ty });
      const at = clear ?? { x: w, y: TEXT_SIZE.tick - 2, anchor: 'end' as const };
      tickLabel(k, k.bg, at.x, at.y, d.threshold.label, { anchor: at.anchor, halo: true });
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
      k.piece.bar((on ? m0 : m1).nodes, i * sp, top, i * sp + tw, top + 24, { role: on ? 'fill' : 'track', radius: 'xs', fade: on ? true : undefined, dl: on ? rowDelay(i, fill) : undefined });
    }
    m0.x = (Math.max(0, fill - 1) * sp) / 2;
    m0.y = top;
    m1.x = fill * sp + (w - fill * sp) / 2;
    m1.y = top;
    if (d.target != null) {
      const tx = (d.target / 100) * w;
      k.piece.bar(k.bg, tx - 1, 0, tx + 1, 36, { tone: 'ink', radius: 'xs' });
      const s = d.targetLabel ?? `Target ${d.target}%`;
      // the target's words keep clear of the two end labels (each end gets at most a fifth of the meter)
      const e0 = d.ends ? fitText(d.ends[0], w * 0.2, TEXT_SIZE.tick) : null;
      const e1 = d.ends ? fitText(d.ends[1], w * 0.2, TEXT_SIZE.tick) : null;
      const leftW = e0 ? measure(e0.s, TEXT_SIZE.tick) + 10 : 0;
      const rightW = e1 ? measure(e1.s, TEXT_SIZE.tick) + 10 : 0;
      const toEnd = tx > w * 0.6;
      const cut = fitText(s, Math.max(40, toEnd ? tx - 6 - leftW : w - rightW - tx - 6), TEXT_SIZE.tick);
      k.piece.axisLabel(k.bg, toEnd ? tx - 6 : tx + 6, h - 1, cut.s, { anchor: toEnd ? 'end' : 'start', title: cut.title });
    }
    if (d.ends) {
      const e0 = fitText(d.ends[0], w * 0.2, TEXT_SIZE.tick);
      const e1 = fitText(d.ends[1], w * 0.2, TEXT_SIZE.tick);
      k.piece.axisLabel(k.bg, 0, h - 1, e0.s, { title: e0.title });
      k.piece.axisLabel(k.bg, w, h - 1, e1.s, { anchor: 'end', title: e1.title });
    }
    k.start = 0;
  },
};

export const slotCharts = {
  'slot-line': slotLine,
  'slot-ticks': slotTicks,
  'slot-meter': slotMeter,
} as const;
