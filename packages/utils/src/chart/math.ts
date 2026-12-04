/**
 * Small, dependency-free maths for SVG/CSS charts (no chart library). Shared
 * by the React and Vue chart components.
 */
import type { ChartColor } from './color';

/** One data point. Every chart takes `data: ChartDatum[]`. */
export interface ChartDatum {
  label: string;
  value: number;
  color?: ChartColor;
}

/** Clamp `value` into `[min, max]`. */
export function clampChartValue(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Sum of the `value`s (non-finite values count as 0). */
export function sumValues(data: readonly { value: number }[]): number {
  return data.reduce((total, d) => total + (Number.isFinite(d.value) ? d.value : 0), 0);
}

/** Largest `value` (0 for an empty list). */
export function maxValue(data: readonly { value: number }[]): number {
  return data.reduce((m, d) => (Number.isFinite(d.value) && d.value > m ? d.value : m), 0);
}

/** `value / total` as a 0–100 percentage, clamped (0 when `total` is 0). */
export function toPercent(value: number, total: number): number {
  if (!total || !Number.isFinite(value)) return 0;
  return clampChartValue((value / total) * 100, 0, 100);
}

/**
 * The change from `previous` to `value` as a signed percentage, one decimal at
 * most ("+18.4%", "−3%", "0%"); empty when there is no previous value to compare.
 */
export function chartChange(value: number, previous: number): string {
  if (!previous || !Number.isFinite(value) || !Number.isFinite(previous)) return '';
  const pct = Math.round(((value - previous) / Math.abs(previous)) * 1000) / 10;
  return `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct)}%`;
}

/**
 * A "nice" axis maximum ≥ `value`: 1, 2, 2.5 or 5 × 10ⁿ (87 → 100, 7496 → 10000).
 * Returns 1 for 0 or negative input so scales never divide by zero.
 */
export function niceMax(value: number): number {
  if (!(value > 0)) return 1;
  const base = 10 ** Math.floor(Math.log10(value));
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (value <= step * base) return step * base;
  }
  return 10 * base;
}

/** `count + 1` evenly spaced ticks from 0 to `max`, e.g. (100, 4) → [0, 25, 50, 75, 100]. */
export function ticks(max: number, count = 4): number[] {
  const n = Math.max(1, Math.round(count));
  return Array.from({ length: n + 1 }, (_, i) => (max * i) / n);
}

/** A linear scale mapping `[d0, d1]` onto `[r0, r1]`. */
export function linearScale(
  domain: readonly [number, number],
  range: readonly [number, number],
): (value: number) => number {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0);
}

/** Cumulative offsets for stacked series: each value gets its `start` and `end` along the stack. */
export function stackValues(values: readonly number[]): { start: number; end: number }[] {
  let acc = 0;
  return values.map((v) => {
    const start = acc;
    acc += Number.isFinite(v) && v > 0 ? v : 0;
    return { start, end: acc };
  });
}

/** Point on a circle; angle in degrees, 0° = 12 o'clock, clockwise. */
export function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/**
 * SVG path `d` for a ring segment (donut slice) between two angles (degrees,
 * 0° = 12 o'clock, clockwise). `innerR` 0 draws a pie slice.
 */
export function arcPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const sweep = clampChartValue(endAngle - startAngle, 0, 359.999);
  const end = startAngle + sweep;
  const large = sweep > 180 ? 1 : 0;
  const o0 = polarToCartesian(cx, cy, outerR, startAngle);
  const o1 = polarToCartesian(cx, cy, outerR, end);
  if (innerR <= 0) {
    return `M ${cx} ${cy} L ${o0.x} ${o0.y} A ${outerR} ${outerR} 0 ${large} 1 ${o1.x} ${o1.y} Z`;
  }
  const i1 = polarToCartesian(cx, cy, innerR, end);
  const i0 = polarToCartesian(cx, cy, innerR, startAngle);
  return [
    `M ${o0.x} ${o0.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${o1.x} ${o1.y}`,
    `L ${i1.x} ${i1.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${i0.x} ${i0.y}`,
    'Z',
  ].join(' ');
}

/**
 * Plain-text summary of a series for a chart's `aria-label` or hidden table
 * caption ("Jan 20, Feb 35, Mar 12"). `format` formats each value.
 */
export function describeData(
  data: readonly ChartDatum[],
  format: (value: number) => string = (v) => String(v),
): string {
  return data.map((d) => `${d.label} ${format(d.value)}`).join(', ');
}

/**
 * Roving-tabindex helper for chart data points (WAI-ARIA APG): the next index
 * for an arrow / Home / End key, or `null` when the key isn't handled.
 * Left/Up go back, Right/Down go forward; no wrap-around.
 */
export function nextChartIndex(key: string, index: number, count: number): number | null {
  if (count <= 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return Math.min(count - 1, index + 1);
    case 'ArrowLeft':
    case 'ArrowUp':
      return Math.max(0, index - 1);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * Grid keyboard model (WAI-ARIA APG Grid) for cells laid out row by row,
 * `columns` per row: the next cell index for a key, or `null` when the key
 * isn't handled. Arrows move one cell without wrapping, Home / End go to the
 * row's first / last cell, Ctrl+Home / Ctrl+End to the grid's first / last
 * cell, Page Up / Page Down to the column's first / last cell.
 */
export function nextGridCell(
  key: string,
  index: number,
  columns: number,
  count: number,
  ctrlKey = false,
): number | null {
  if (count <= 0 || columns <= 0) return null;
  const row = Math.floor(index / columns);
  const col = index % columns;
  const rowEnd = Math.min(count - 1, row * columns + columns - 1);
  switch (key) {
    case 'ArrowRight':
      return Math.min(index + 1, rowEnd);
    case 'ArrowLeft':
      return col > 0 ? index - 1 : index;
    case 'ArrowDown':
      return index + columns < count ? index + columns : index;
    case 'ArrowUp':
      return index >= columns ? index - columns : index;
    case 'Home':
      return ctrlKey ? 0 : row * columns;
    case 'End':
      return ctrlKey ? count - 1 : rowEnd;
    case 'PageUp':
      return col;
    case 'PageDown':
      return col + Math.floor((count - 1 - col) / columns) * columns;
    default:
      return null;
  }
}
