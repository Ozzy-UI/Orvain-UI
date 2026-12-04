/** Where each row of a grid sits now, keyed by `data-row`. Take it before a change moves rows. */
export function rowTops(grid: HTMLElement): Map<string, number> {
  return new Map(Array.from(grid.querySelectorAll<HTMLElement>('[data-row]')).map((r) => [r.dataset.row as string, r.getBoundingClientRect().top]));
}

/**
 * FLIP: after rows moved, glide each from where it was to where it is now.
 * Reduced motion snaps (no animation at all). Returns nothing; the browser
 * runs the animations.
 */
export function flipRows(grid: HTMLElement, before: Map<string, number>): void {
  if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const row of Array.from(grid.querySelectorAll<HTMLElement>('[data-row]'))) {
    const was = before.get(row.dataset.row as string);
    if (was == null || typeof row.animate !== 'function') continue;
    const d = was - row.getBoundingClientRect().top;
    if (Math.abs(d) < 1) continue;
    row.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }
}
