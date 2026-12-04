/** The fraction a `ProgressRing` shows: `value / max`, clamped to 0 to 1 (0 when `max` is 0). */
export function progressRingFraction(value: number, max: number): number {
  return max ? Math.max(0, Math.min(1, value / max)) : 0;
}
