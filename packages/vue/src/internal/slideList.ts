import { flipList, measurePositions, type ListPositions } from '@orvain/utils';

/** Where each keyed child sits on screen (see `measurePositions` in `@orvain/utils`). */
export type { ListPositions };

/** Reads where each `[keyAttr]` child of `container` currently sits (moving ones included). */
export function measureList(container: HTMLElement | null, keyAttr: string): ListPositions {
  return measurePositions(container, keyAttr);
}

/**
 * Slides the children that moved since `before` was measured from their old
 * place into the new one (FLIP), so a stack closes up or makes room smoothly
 * instead of jumping. New children are left to their own entrance. Timing and
 * reduced motion come from `flipList`.
 */
export function slideList(container: HTMLElement | null, keyAttr: string, before: ListPositions): void {
  flipList(container, keyAttr, before, 'base');
}
