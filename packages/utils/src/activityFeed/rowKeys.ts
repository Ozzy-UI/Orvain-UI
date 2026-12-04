/* ── Keys inside one message row ─────────────────────────────────────────────
   A row of the feed is one tab stop. The right arrow steps into its controls (the
   action pill, then the reaction chips), the arrows move along them and Escape or
   the left arrow before the first goes back to the row. Browser-only helpers. */

/** The row's own buttons in order, leaving out the rows of an open menu. */
function feedRowControls(row: HTMLElement): HTMLElement[] {
  return Array.from(row.querySelectorAll<HTMLElement>('button')).filter((b) => !b.closest('[role="menu"], [role="listbox"]') && !b.hasAttribute('disabled'));
}

/** Takes the row's buttons out of the tab order: the row is the one stop. */
export function feedRowSettle(row: HTMLElement): void {
  for (const b of feedRowControls(row)) if (b.tabIndex !== -1 && document.activeElement !== b) b.tabIndex = -1;
}

/** Where focus goes for a key pressed on the row or on one of its controls; null when the key is not ours. */
export function feedRowStep(row: HTMLElement, from: Element | null, key: string): HTMLElement | null {
  const items = feedRowControls(row);
  if (from === row) return key === 'ArrowRight' ? (items[0] ?? null) : null;
  const i = items.indexOf(from as HTMLElement);
  if (i < 0) return null;
  if (key === 'Escape') return row;
  if (key === 'ArrowRight') return items[Math.min(i + 1, items.length - 1)] ?? null;
  if (key === 'ArrowLeft') return i === 0 ? row : (items[i - 1] ?? null);
  return null;
}
