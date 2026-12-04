/**
 * Banded colour levels shared by the heatmap (VerticalBarChart v4) and
 * DotGrid: a value takes the look of the last level whose `min` it reaches.
 */

/** Anything with a lower bound: a heatmap band, a dot-grid level… */
export interface ChartLevel {
  /** Values `>= min` use this level. */
  min: number;
}

/**
 * The level a value falls in: the last of `levels` (lowest first) whose
 * `min` it reaches, else the first level (values under every band), or
 * `undefined` for an empty list.
 */
export function chartLevelOf<T extends ChartLevel>(value: number, levels: readonly T[]): T | undefined {
  let found: T | undefined;
  for (const level of levels) if (value >= level.min) found = level;
  return found ?? levels[0];
}
