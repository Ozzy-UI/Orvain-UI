/**
 * Maths of a range bar: where a value sits against a normal band, and which
 * scale shows the band and the value together.
 */

/** Where a value sits: inside the band (`normal`), above it (`high`), below it (`low`), or flagged `critical`. */
export type RangeBarStatus = 'normal' | 'high' | 'low' | 'critical';

/** Share of the band's width added on each open side of the default scale. */
const PAD = 0.25;

const finite = (n: number | undefined): n is number => n !== undefined && Number.isFinite(n);

/**
 * `high` above the band, `low` below it, `normal` inside it (a bound left out
 * is open); `undefined` when there is no band or the value is not a number.
 */
export function rangeBarStatus(value: number, low?: number, high?: number): RangeBarStatus | undefined {
  if (!Number.isFinite(value) || (!finite(low) && !finite(high))) return undefined;
  if (finite(low) && value < low) return 'low';
  if (finite(high) && value > high) return 'high';
  return 'normal';
}

/**
 * The scale of a range bar. A `min` or `max` given is used as is; the other is
 * the lowest or highest of the value and the band, with a quarter of the band's
 * width of room (of the value's distance, with no band).
 */
export function rangeBarDomain(
  value: number,
  low?: number,
  high?: number,
  min?: number,
  max?: number,
): { min: number; max: number } {
  const points = [value, low, high].filter(finite);
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const room = (hi - lo || Math.abs(hi) || 1) * PAD;
  let start = finite(min) ? min : lo - room;
  let end = finite(max) ? max : hi + room;
  // A scale that would cross zero only because of the padding stays at zero.
  if (!finite(min) && lo >= 0 && start < 0) start = 0;
  if (!finite(max) && hi <= 0 && end > 0) end = 0;
  if (!(end > start)) end = start + 1;
  return { min: start, max: end };
}
