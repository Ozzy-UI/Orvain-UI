/**
 * Skeleton sizing helpers, shared by the React and Vue Skeleton so the
 * `width` / `height` / `radius` / `lines` props resolve the same way.
 */

/** A px number or CSS length as a CSS value; `undefined` for nothing. */
export function skeletonLength(value: number | string | undefined | null): string | undefined {
  if (value == null || value === '') return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

/** A corner radius: a px number follows the corner scale, a string is used as is. */
export function skeletonRadius(value: number | string | undefined | null): string | undefined {
  if (value == null || value === '') return undefined;
  return typeof value === 'number' ? `calc(${value}px * var(--orvain-corner-scale, 1))` : value;
}

/** The number of text bars: a whole number, at least 1. */
export function skeletonLines(value: number | undefined | null): number {
  if (value == null || !Number.isFinite(value)) return 1;
  return Math.max(1, Math.floor(value));
}
