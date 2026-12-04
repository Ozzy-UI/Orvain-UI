/**
 * Stepped shading shared by the heat table: a value falls in one of `steps`
 * even bands between `min` and `max`, and each band mixes the paint in at a
 * fixed strength, from a quiet wash to a strong fill.
 */

/** Fewest and most shades a heat table draws. */
const HEAT_STEPS_MIN = 2;
const HEAT_STEPS_MAX = 8;

/** Share of the paint (percent) at the lightest step, which still reads as data, and the spread up to the step before the last. */
const HEAT_MIX_MIN = 10;
const HEAT_MIX_LAST = 56;
/** Grey is dark enough from here that its cells take light text. */
const HEAT_GREY_LIGHT_FROM = 50;

/** `steps` kept to a whole number in range (default 5). */
export function heatSteps(steps = 5): number {
  return Math.min(HEAT_STEPS_MAX, Math.max(HEAT_STEPS_MIN, Math.round(steps)));
}

/**
 * The step (1 = lightest … `steps` = strongest) of `value` between `min` and
 * `max`. Values outside the range take the nearest end; an empty range is
 * the lightest step.
 */
export function heatStep(value: number, min: number, max: number, steps = 5): number {
  const n = heatSteps(steps);
  if (!(max > min)) return 1;
  const ratio = (value - min) / (max - min);
  return Math.min(n, Math.floor(Math.min(Math.max(ratio, 0), 1) * n) + 1);
}

/** Share of the paint (percent, whole) a step mixes in. The last step is the full paint; the others stay light enough for dark text. */
export function heatMix(step: number, steps = 5): number {
  const n = heatSteps(steps);
  const k = Math.min(n, Math.max(1, step)) - 1;
  if (k === n - 1) return 100;
  return Math.round(HEAT_MIX_MIN + (HEAT_MIX_LAST * k) / Math.max(n - 2, 1));
}

/** Chart paints too bright for white text, even at full strength. */
const BRIGHT_PAINTS: readonly string[] = [
  'neutral', 'yellow', 'orange', 'green', 'green-dark', 'blue-light', 'blue-lighter', 'yellow-light', 'orange-light',
];

/**
 * The step (1 = lightest) from which a cell of `paint` takes light text: the strongest step, from
 * the half-way step for `grey`, never for the bright chart colours (green, yellow, orange…).
 * A `var(--…)` paint is taken as one that is dark at full strength.
 */
export function heatLightFrom(paint: string, steps = 5): number {
  const n = heatSteps(steps);
  if (BRIGHT_PAINTS.includes(paint)) return n + 1;
  if (paint === 'grey') {
    for (let step = 1; step <= n; step++) if (heatMix(step, n) >= HEAT_GREY_LIGHT_FROM) return step;
  }
  return n;
}
