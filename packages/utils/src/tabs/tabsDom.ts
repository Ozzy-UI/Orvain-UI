/** DOM helpers of the tabs blocks (an indicator that slides under the chosen tab). Browser only. */

export type IndicatorKind = 'thumb' | 'line';

/**
 * Moves `el` (a thumb, or a 2px line along the bottom edge) to cover `target`, measured from the
 * rendered boxes so a wrapped track, a grid or a changed label width all work. `instant` skips the glide.
 */
export function placeTabIndicator(track: HTMLElement | null, el: HTMLElement | null, target: HTMLElement | null, kind: IndicatorKind = 'thumb', instant = false): void {
  if (!track || !el) return;
  if (!target || !target.offsetParent) {
    el.style.opacity = '0';
    return;
  }
  el.style.opacity = '';
  const a = track.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (instant) el.style.transition = 'none';
  el.style.width = `${b.width}px`;
  if (kind === 'thumb') el.style.height = `${b.height}px`;
  el.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top + (kind === 'line' ? b.height - 2 : 0)}px)`;
  if (instant) {
    void el.offsetWidth;
    el.style.transition = '';
  }
}

/** Re-places the indicator whenever the track or one of its buttons changes size, and once the fonts load. Returns the cleanup. */
export function watchIndicator(track: HTMLElement | null, place: (instant: boolean) => void): () => void {
  place(true);
  if (!track) return () => undefined;
  let ro: ResizeObserver | undefined;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(() => place(true));
    ro.observe(track);
    track.querySelectorAll('button').forEach((b) => ro?.observe(b));
  }
  let live = true;
  if (typeof document !== 'undefined' && document.fonts?.ready) void document.fonts.ready.then(() => live && place(true));
  return () => {
    live = false;
    ro?.disconnect();
  };
}
