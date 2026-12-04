/**
 * The scale a chart frame shares with the marks drawn inside it (ChartFrame →
 * ChartLine, ChartReference, ChartPin). Every position is a 0–1 ratio of the
 * plot, so marks place themselves with percentages and need no layout reads.
 */
import { niceMax } from './math';

/** Which way the value axis runs: `vertical` (values grow up) or `horizontal` (values grow right). */
export type ChartOrientation = 'vertical' | 'horizontal';

/**
 * Where category `i` sits along the category axis:
 * - `center`: the middle of its slot, `(i + 0.5) / count` (bar charts).
 * - `edge`: first and last category on the plot edges, `i / (count - 1)` (line and area charts).
 */
export type ChartCategoryPlacement = 'center' | 'edge';

export interface ChartScaleOptions {
  /** Value at the start of the value axis (default 0). */
  min?: number;
  /** Value at the end of the value axis (default 100). */
  max?: number;
  /** Rounds `max` up to a nice number (`niceMax`), default false. */
  nice?: boolean;
  /** Number of categories along the other axis (default 0). */
  count?: number;
  /** Value-axis direction (default `vertical`). */
  orientation?: ChartOrientation;
  /** Category placement (default `center`). */
  placement?: ChartCategoryPlacement;
}

export interface ChartScale {
  min: number;
  max: number;
  count: number;
  orientation: ChartOrientation;
  placement: ChartCategoryPlacement;
  /** Value → 0–1 along the value axis (clamped; 0 for non-finite input). */
  toRatio(value: number): number;
  /** Category index → 0–1 along the category axis. */
  categoryRatio(index: number): number;
  /** The 0–1 span covering categories `from`…`to` (whole slots for `center`, point to point for `edge`). */
  categorySpan(from: number, to: number): [number, number];
}

/** Builds a `ChartScale`. A `max` that is not above `min` gets a span of 1. */
export function chartScale({
  min = 0,
  max = 100,
  nice = false,
  count = 0,
  orientation = 'vertical',
  placement = 'center',
}: ChartScaleOptions = {}): ChartScale {
  const lo = Number.isFinite(min) ? min : 0;
  let hi = Number.isFinite(max) ? max : 100;
  if (nice) hi = lo + niceMax(hi - lo);
  if (!(hi > lo)) hi = lo + 1;
  const n = Math.max(0, Math.floor(count));
  const clamp = (r: number) => Math.min(Math.max(r, 0), 1);
  const categoryRatio = (index: number): number => {
    if (n <= 0 || !Number.isFinite(index)) return 0;
    if (placement === 'edge') return n > 1 ? clamp(index / (n - 1)) : 0.5;
    return clamp((index + 0.5) / n);
  };
  return {
    min: lo,
    max: hi,
    count: n,
    orientation,
    placement,
    toRatio: (value) => (Number.isFinite(value) ? clamp((value - lo) / (hi - lo)) : 0),
    categoryRatio,
    categorySpan: (from, to) => {
      const a = Math.min(from, to);
      const b = Math.max(from, to);
      if (n <= 0) return [0, 0];
      if (placement === 'edge') return [categoryRatio(a), categoryRatio(b)];
      return [clamp(a / n), clamp((b + 1) / n)];
    },
  };
}
