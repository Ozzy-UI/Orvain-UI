import { flipList, measurePositions, type ListPositions } from '@orvain/utils';

/** Where each row of a grid sits now, keyed by `data-row`. Take it before a change moves rows. */
export function rowTops(grid: HTMLElement): Map<string, number> {
  return new Map(Array.from(grid.querySelectorAll<HTMLElement>('[data-row]')).map((r) => [r.dataset.row as string, r.getBoundingClientRect().top]));
}

/**
 * FLIP: after rows moved, glide each from where it was to where it is now
 * (the `flipList` helper: motion tokens, nothing under reduced motion).
 * Returns nothing; the browser runs the animations.
 */
export function flipRows(grid: HTMLElement, before: Map<string, number>): void {
  const now = measurePositions(grid, 'data-row');
  const from: ListPositions = new Map();
  before.forEach((y, key) => {
    const at = now.get(key);
    if (at) from.set(key, { x: at.x, y });
  });
  flipList(grid, 'data-row', from);
}
