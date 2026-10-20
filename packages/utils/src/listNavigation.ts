/**
 * Index arithmetic behind the WAI-ARIA APG listbox / menu / toolbar keyboard
 * model, shared by React `useListNavigation` and its Vue twin. Items are
 * addressed by index; disabled items are skipped.
 */

export type ListOrientation = 'vertical' | 'horizontal' | 'both';
export type ListMove = 'next' | 'prev' | 'first' | 'last';

/** First enabled index from `from` in `step` direction (inclusive), or -1. */
export function findEnabledIndex(
  count: number,
  isDisabled: (index: number) => boolean,
  from: number,
  step: 1 | -1,
  loop: boolean,
): number {
  for (let k = 0; k < count; k += 1) {
    let i = from + k * step;
    if (loop) i = ((i % count) + count) % count;
    else if (i < 0 || i >= count) return -1;
    if (!isDisabled(i)) return i;
  }
  return -1;
}

/**
 * Index `move` lands on from `current` (-1 = nothing active). With nothing
 * active, next starts at the first item and prev at the last. Without `loop`
 * the ends hold.
 */
export function moveIndex(
  move: ListMove,
  current: number,
  count: number,
  isDisabled: (index: number) => boolean,
  loop: boolean,
): number {
  if (count <= 0) return -1;
  if (move === 'first') return findEnabledIndex(count, isDisabled, 0, 1, false);
  if (move === 'last') return findEnabledIndex(count, isDisabled, count - 1, -1, false);
  const step = move === 'next' ? 1 : -1;
  if (current < 0 || current >= count) {
    return findEnabledIndex(count, isDisabled, step === 1 ? 0 : count - 1, step, false);
  }
  const found = findEnabledIndex(count, isDisabled, current + step, step, loop);
  return found === -1 ? current : found;
}

/** The move a key requests for an orientation, or null when the key isn't navigation. */
export function keyToMove(
  key: string,
  orientation: ListOrientation,
  rtl = false,
  homeEnd = true,
): ListMove | null {
  const vertical = orientation !== 'horizontal';
  const horizontal = orientation !== 'vertical';
  switch (key) {
    case 'ArrowDown':
      return vertical ? 'next' : null;
    case 'ArrowUp':
      return vertical ? 'prev' : null;
    case 'ArrowRight':
      return horizontal ? (rtl ? 'prev' : 'next') : null;
    case 'ArrowLeft':
      return horizontal ? (rtl ? 'next' : 'prev') : null;
    case 'Home':
      return homeEnd ? 'first' : null;
    case 'End':
      return homeEnd ? 'last' : null;
    default:
      return null;
  }
}

/** Typed characters are joined while keys arrive less than this far apart (APG). */
export const TYPEAHEAD_TIMEOUT_MS = 500;

export interface Typeahead {
  /**
   * Feeds one key. Returns the index to activate, -1 when nothing matches,
   * or null when the key isn't part of typeahead (not printable, or a space
   * that doesn't continue a search).
   */
  handle(key: string, current: number, count: number, getLabel: (index: number) => string, isDisabled: (index: number) => boolean, now?: number): number | null;
  /** True while a search is in progress, so Space joins it instead of selecting. */
  active(now?: number): boolean;
  reset(): void;
}

/**
 * APG typeahead: the typed string matches the start of an enabled item's
 * label (case-insensitive), searching from the item after the active one.
 * Repeating one letter cycles through the items that start with it.
 */
export function createTypeahead(timeout = TYPEAHEAD_TIMEOUT_MS): Typeahead {
  let buffer = '';
  let last = -Infinity;
  const active = (now = Date.now()) => buffer !== '' && now - last < timeout;
  return {
    active,
    reset() {
      buffer = '';
      last = -Infinity;
    },
    handle(key, current, count, getLabel, isDisabled, now = Date.now()) {
      if (key.length !== 1) return null;
      if (key === ' ' && !active(now)) return null;
      buffer = (active(now) ? buffer : '') + key.toLowerCase();
      last = now;
      const cycling = buffer.split('').every((c) => c === buffer[0]);
      const search = cycling ? buffer[0]! : buffer;
      // A longer string may still match the active item; a single letter moves on.
      const from = cycling ? current + 1 : Math.max(current, 0);
      for (let k = 0; k < count; k += 1) {
        const i = (((from + k) % count) + count) % count;
        if (!isDisabled(i) && getLabel(i).trim().toLowerCase().startsWith(search)) return i;
      }
      return -1;
    },
  };
}
