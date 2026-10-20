/** One slot in a pagination row: a page number or a collapsed "…" gap. */
export type PaginationRangeItem = number | 'ellipsis-start' | 'ellipsis-end';

/**
 * MUI-style pagination range — shared by Pagination and PaginationGroup:
 *   [1, …boundary, …(start-ellipsis?), …(siblings around page), (end-ellipsis?), …boundary…]
 * Always includes the first `boundaryCount` and last `boundaryCount` pages,
 * and always yields the same number of slots once the page count exceeds
 * them (the ellipsis never replaces a single page).
 */
export function buildPaginationRange(
  page: number,
  pageCount: number,
  siblingCount: number,
  boundaryCount: number,
  /** Constant-width window (MUI): near an end the window keeps every slot,
   *  so page 1 of 26 reads `1 2 3 4 5 … 26` (orvain.dev pagination blocks). */
  fixedWidth = false,
): PaginationRangeItem[] {
  const total = Math.max(1, pageCount);
  const current = Math.min(Math.max(1, page), total);

  // If everything fits, just enumerate.
  const totalNumbers = boundaryCount * 2 + siblingCount * 2 + 3; // boundaries + siblings + current + 2 ellipses
  if (totalNumbers >= total) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const startPages = Array.from({ length: boundaryCount }, (_, i) => i + 1);
  const endPages = Array.from({ length: boundaryCount }, (_, i) => total - boundaryCount + 1 + i);

  // Website match (orvain.dev Pagination bar): near an end the window grows by
  // one page only, so page 1 of 17 reads `1 2 3 … 16 17` and page 17 reads
  // `1 2 … 15 16 17` (the old constant-width window added a 4th / 14th page).
  const grow = fixedWidth ? 1 : 0;
  const siblingsStart = Math.max(Math.min(current - siblingCount, total - boundaryCount - siblingCount * 2 - grow), boundaryCount + 2);
  const siblingsEnd = Math.min(Math.max(current + siblingCount, boundaryCount + siblingCount * 2 + 1 + grow), endPages.length > 0 ? endPages[0]! - 2 : total - 1);

  const items: PaginationRangeItem[] = [];
  for (const p of startPages) items.push(p);
  if (siblingsStart > boundaryCount + 2) items.push('ellipsis-start');
  else if (boundaryCount + 1 < total - boundaryCount) items.push(boundaryCount + 1);

  for (let p = siblingsStart; p <= siblingsEnd; p += 1) items.push(p);

  if (siblingsEnd < total - boundaryCount - 1) items.push('ellipsis-end');
  else if (total - boundaryCount > boundaryCount) items.push(total - boundaryCount);

  for (const p of endPages) items.push(p);

  // Deduplicate consecutive numeric repeats (can happen when ranges overlap).
  const out: PaginationRangeItem[] = [];
  for (const it of items) {
    if (typeof it === 'number' && typeof out[out.length - 1] === 'number' && out[out.length - 1] === it) continue;
    out.push(it);
  }
  return out;
}

/**
 * Keyboard focus must not fall back to <body> when the control that was just
 * activated (Previous / Next / First / Last) becomes disabled at an end of the
 * range (WCAG 2.4.3). Call after the new page has rendered: when `trigger` is
 * now disabled, focus moves to the current page inside `container`.
 */
export function keepPaginationFocus(trigger: HTMLElement | null, container: Element | null): void {
  if (!trigger || !container) return;
  // A <button> turns `disabled`; a link (`getItemHref`) turns `aria-disabled`.
  const disabled = (trigger as HTMLButtonElement).disabled || trigger.getAttribute('aria-disabled') === 'true';
  if (!disabled) return;
  if (document.activeElement && document.activeElement !== document.body && document.activeElement !== trigger) return;
  container.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
}
