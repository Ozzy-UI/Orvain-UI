import { clamp } from '../helpers';
import { type ProgressTranslate } from './core';

/* Graph: the goal ring (Refined), a dial whose spokes are days, a bar against last period. State and maths only. */

export interface GraphPeriod {
  /** The segmented switch's word ("Week"). */
  key: string;
  /** The goal for the period. */
  goal: number;
  /** The count so far. */
  value: number;
  /** The count at the same point of the previous period. */
  last: number;
  /** "vs last month". */
  vsLabel: string;
  /** "Last month". */
  lastLabel: string;
  /** "this month", for the spoken value. */
  caption: string;
  /** A label for each slot of the period (day or week), `labels.length` slots in all. */
  labels: string[];
  /** How many slots have passed: `series.length`. */
  current: number;
  /** The count for each slot that has passed. */
  series: number[];
}

/** Change against last period, in whole percent. */
export const graphTrend = (p: GraphPeriod) => Math.round(((p.value - p.last) / p.last) * 100);

/** The signed percentage as written in the chip. */
export const graphTrendText = (p: GraphPeriod) => {
  const tr = graphTrend(p);
  return `${tr >= 0 ? '+' : '−'}${Math.abs(tr)}%`;
};

const f1 = (n: number) => Number(n.toFixed(1));

/* ── Refined: twenty dashes on a half ring ── */

export const GRAPH_DASHES = 20;

/** The twenty dashes of the half ring: where each starts and ends in the 320 x 176 view. */
export function graphRingDashes() {
  const cx = 160;
  const cy = 166;
  const r0 = 118;
  const r1 = 146;
  return Array.from({ length: GRAPH_DASHES }, (_, i) => {
    const a = Math.PI - (i / (GRAPH_DASHES - 1)) * Math.PI;
    const cs = Math.cos(a);
    const sn = Math.sin(a);
    return { x1: f1(cx + r0 * cs), y1: f1(cy - r0 * sn), x2: f1(cx + r1 * cs), y2: f1(cy - r1 * sn) };
  });
}

/** How many dashes are lit: each is 5% of the goal. */
export const graphLit = (p: GraphPeriod) => Math.round((p.value / p.goal) * GRAPH_DASHES);

export function graphMeterText(p: GraphPeriod, t: ProgressTranslate) {
  const tr = graphTrend(p);
  return t('data.progress.graph.valueText', { value: p.value, goal: p.goal, caption: p.caption, percent: Math.round((p.value / p.goal) * 100), dir: t(tr >= 0 ? 'data.progress.graph.up' : 'data.progress.graph.down'), change: Math.abs(tr), vs: p.vsLabel });
}

/* ── History: every spoke is a day ── */

const H_CX = 160;
const H_CY = 166;
const H_R0 = 94;
const H_RMAX = 150;

/** A spoke's end points for a length. */
function spokeAt(count: number, i: number, len: number) {
  const a = Math.PI - ((i + 0.5) / count) * Math.PI;
  const cs = Math.cos(a);
  const sn = Math.sin(a);
  return { x1: f1(H_CX + H_R0 * cs), y1: f1(H_CY - H_R0 * sn), x2: f1(H_CX + (H_R0 + len) * cs), y2: f1(H_CY - (H_R0 + len) * sn) };
}

/** The spokes of a period at growth `k` (0 to 1): the slots that have passed are as long as their count, the rest are stubs. */
export function graphSpokes(p: GraphPeriod, k = 1) {
  const n = p.labels.length;
  const mx = Math.max(...p.series, 1);
  const strokeWidth = f1(Math.min(12, ((Math.PI * H_R0) / n) * 0.6));
  return p.labels.map((label, i) => {
    const full = i < p.current ? 8 + ((p.series[i] as number) / mx) * (H_RMAX - H_R0 - 8) : 6;
    const tt = clamp(k * 1.6 - (i / n) * 0.6, 0, 1);
    const e = 1 - Math.pow(1 - tt, 3);
    return { index: i, label, future: i >= p.current, strokeWidth, ...spokeAt(n, i, Math.max(2, full * e)) };
  });
}

/** The spoke under a point of the 320 x 176 view, or -1. */
export function graphSpokeIndex(x: number, y: number, count: number): number {
  const dx = x - H_CX;
  const dy = H_CY - y;
  if (dy < -14 || Math.hypot(dx, dy) < H_R0 - 24) return -1;
  const a = Math.atan2(Math.max(dy, 0), dx);
  return clamp(Math.floor(((Math.PI - a) / Math.PI) * count), 0, count - 1);
}

/** The spoke an arrow key moves to from `hot` (-1 for none). */
export function graphSpokeKey(key: string, hot: number, p: GraphPeriod): number | null {
  const n = p.labels.length;
  const start = hot < 0 ? p.current - 1 : hot;
  if (key === 'ArrowRight' || key === 'ArrowUp') return hot < 0 ? start : Math.min(n - 1, hot + 1);
  if (key === 'ArrowLeft' || key === 'ArrowDown') return hot < 0 ? start : Math.max(0, hot - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return null;
}

/** What the centre says for a spoke: its count (or a dash), its label. */
export function graphSpokeReading(p: GraphPeriod, i: number, t: ProgressTranslate) {
  const value = i < p.current ? (p.series[i] as number) : null;
  return { value, caption: `${p.labels[i]}${value === null ? ` · ${t('data.progress.graph.stillToCome')}` : ''}` };
}

/* ── Versus: twenty segments and last period's mark ── */

const GRAPH_SEGMENTS = 20;

/** How full each of the twenty segments is (0 to 1). */
export const graphSegmentFills = (p: GraphPeriod) => {
  const per = p.goal / GRAPH_SEGMENTS;
  return Array.from({ length: GRAPH_SEGMENTS }, (_, i) => clamp((p.value - i * per) / per, 0, 1));
};

/** Pixel position of a value along the segments (4px gaps), given the width of the segment row. */
function graphSegmentX(p: GraphPeriod, value: number, rowWidth: number): number {
  const gap = 4;
  const w = (rowWidth - gap * (GRAPH_SEGMENTS - 1)) / GRAPH_SEGMENTS;
  const x = clamp(value / (p.goal / GRAPH_SEGMENTS), 0, GRAPH_SEGMENTS);
  const k = Math.min(GRAPH_SEGMENTS - 1, Math.floor(x));
  return k * (w + gap) + (x - k) * w;
}

/** Where the last-period mark, its label and the bracket sit. */
export function graphVersusPlace(p: GraphPeriod, rowWidth: number, boxWidth: number, labelWidth: number) {
  const mark = graphSegmentX(p, p.last, rowWidth);
  const now = graphSegmentX(p, p.value, rowWidth);
  const a = Math.min(mark, now);
  const b = Math.max(mark, now);
  return { mark, labelLeft: clamp(mark - labelWidth / 2, 0, Math.max(0, boxWidth - labelWidth)), bracketLeft: a, bracketWidth: Math.max(2, b - a) };
}

export function graphVersusText(p: GraphPeriod, t: ProgressTranslate) {
  const d = p.value - p.last;
  return t('data.progress.graph.versusText', { value: p.value, goal: p.goal, caption: p.caption, last: p.lastLabel, lastValue: p.last, diff: t(d >= 0 ? 'data.progress.graph.more' : 'data.progress.graph.fewer', { count: Math.abs(d) }), sign: d >= 0 ? '+' : '−', percent: Math.abs(graphTrend(p)) });
}
