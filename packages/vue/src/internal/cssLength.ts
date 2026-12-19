/**
 * A size prop's value in px. A number is px already; a string is any CSS length
 * (a layout token such as `var(--orvain-chart-layout-state-height-md)`, `calc(…)`, `12rem`), resolved where it is used:
 * a hidden probe under `host` takes it as its height, so a layout token reads in
 * the host's own cascade. `undefined` when it cannot be read (no DOM, an unset token).
 */
export function cssLengthPx(host: Element | null | undefined, length: number | string | undefined): number | undefined {
  if (typeof length === 'number') return length;
  if (length == null || !host || typeof document === 'undefined') return undefined;
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.inlineSize = '0';
  probe.style.blockSize = length;
  host.appendChild(probe);
  const px = probe.getBoundingClientRect().height;
  probe.remove();
  return px > 0 ? px : undefined;
}

/** A size prop as a CSS length: a number is px. */
export const cssLength = (length: number | string): string => (typeof length === 'number' ? `${length}px` : length);
