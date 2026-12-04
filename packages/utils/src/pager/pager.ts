/**
 * Pager maths shared by the pagination blocks: which page numbers a row
 * shows, which records a page holds and how a range is written. No markup;
 * the React and Vue views draw the row.
 */

export type PagerSlot = number | 'gap';

/** Seven slots on a wide row: 1, a gap, the neighbours of the current page, a gap, the last. */
export function pagerWindow7(current: number, total: number): PagerSlot[] {
  if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'gap', total];
  if (current >= total - 3) return [1, 'gap', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'gap', current - 1, current, current + 1, 'gap', total];
}

/** Five slots for a phone-width row. */
export function pagerWindow5(current: number, total: number): PagerSlot[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 'gap', total];
  if (current >= total - 2) return [1, 'gap', total - 2, total - 1, total];
  return [1, 'gap', current, 'gap', total];
}

export const clampPage = (page: number, total: number): number => Math.max(1, Math.min(Math.max(1, total), Math.round(page) || 1));

export const pageCount = (items: number, perPage: number): number => Math.max(1, Math.ceil(items / Math.max(1, perPage)));

/** The first and last record number on a page (both 0 when the set is empty). */
export function pageRecords(page: number, perPage: number, items: number): { from: number; to: number } {
  if (items <= 0) return { from: 0, to: 0 };
  return { from: (page - 1) * perPage + 1, to: Math.min(page * perPage, items) };
}

/** Group digits with the locale's separator (24,816). */
export const formatPageCount = (n: number, locale?: string): string => Number(n).toLocaleString(locale ?? 'en-US');

/** What the arrow keys, Home and End do inside a pager. `undefined` leaves the key alone. */
export function pagerKeyTarget(key: string, current: number, total: number): number | undefined {
  if (key === 'ArrowLeft') return clampPage(current - 1, total);
  if (key === 'ArrowRight') return clampPage(current + 1, total);
  if (key === 'Home') return 1;
  if (key === 'End') return total;
  return undefined;
}

/** Below this content width (px) of the box a plain pager sits in, it draws five slots and drops First / Last. */
export const PAGER_NARROW_WIDTH = 460;

/** The width inside the padding of `el` (what a CSS container query on it measures). */
function contentWidth(el: HTMLElement): number {
  if (typeof getComputedStyle === 'undefined') return el.clientWidth;
  const s = getComputedStyle(el);
  return el.clientWidth - (parseFloat(s.paddingLeft) || 0) - (parseFloat(s.paddingRight) || 0);
}

/**
 * Watches the content width of `el` (the box the pager sits in, not the window) and calls back
 * with whether it is at or under `max`, now and whenever that flips. A box that is not laid out
 * (width 0) counts as wide. Returns the disconnect.
 */
export function observePagerNarrow(el: HTMLElement, cb: (narrow: boolean) => void, max = PAGER_NARROW_WIDTH): () => void {
  const read = () => {
    const w = contentWidth(el);
    return w > 0 && w <= max;
  };
  let last = read();
  cb(last);
  if (typeof ResizeObserver === 'undefined') return () => {};
  const ro = new ResizeObserver(() => {
    const now = read();
    if (now !== last) {
      last = now;
      cb(now);
    }
  });
  ro.observe(el);
  return () => ro.disconnect();
}
