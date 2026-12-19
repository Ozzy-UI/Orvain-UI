/**
 * Shaded-bar heat table maths: each value draws a bar whose length is its
 * share of the scale (`heatShare`) and whose shade is one of four steps
 * (`heatStep`), so a cell shows both its size and how hot it is.
 */

/** Steps of shade a heat bar takes (the chart-heat-<paint>-1…4 tokens). */
export const HEAT_STEPS = 4;

/** The paints a heat table can use: each has its own four chart-heat tokens, with dark values. */
export const HEAT_PAINTS = ['blue', 'purple', 'green', 'grey'] as const;
export type HeatPaint = (typeof HEAT_PAINTS)[number];

/** `paint` if it has heat tokens, else blue. */
export function heatPaint(paint: string | undefined): HeatPaint {
  return (HEAT_PAINTS as readonly string[]).includes(paint ?? '') ? (paint as HeatPaint) : 'blue';
}

/**
 * The step (1 = lightest … 4 = strongest) of `value` between `min` and `max`.
 * Values outside the range take the nearest end; an empty range is the lightest step.
 */
export function heatStep(value: number, min: number, max: number): number {
  if (!(max > min)) return 1;
  const ratio = (value - min) / (max - min);
  return Math.min(HEAT_STEPS, Math.floor(Math.min(Math.max(ratio, 0), 1) * HEAT_STEPS) + 1);
}

/** Bar length of `value` as a share (0 to 1) of `max`, from 0. Negative and empty scales give 0. */
export function heatShare(value: number, max: number): number {
  if (!(max > 0)) return 0;
  return Math.min(1, Math.max(0, value / max));
}
