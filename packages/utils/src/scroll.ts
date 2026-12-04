/**
 * Scroll measuring shared by ScrollFade, Scrollbar, ScrollIndicator and the
 * HorizontalTabMenu edge fade (React and Vue). Framework-free: each component
 * calls `watchScroll` once its element exists and reads `scrollEdges` /
 * `scrollThumb` in the callback.
 */

/** Which way a container scrolls. */
export type ScrollAxis = 'vertical' | 'horizontal';

/** Whether there is content past each edge of a scroll container. `start` is the
 *  top (vertical) or the inline start (horizontal: left, or right in RTL). */
export interface ScrollEdges {
  start: boolean;
  end: boolean;
}

/** Size and position of a scrollbar thumb along a track, in px. */
export interface ScrollThumb {
  /** Thumb length: the track length times visible / total, never under `minSize`. */
  size: number;
  /** Thumb offset from the track start. */
  offset: number;
  /** False when everything is visible (nothing to scroll). */
  scrollable: boolean;
}

/** Content within this many px of an edge counts as at the edge (sub-pixel rounding). */
const EDGE_SLACK = 1;

function metrics(el: HTMLElement, axis: ScrollAxis) {
  return axis === 'horizontal'
    ? // RTL scrollLeft runs 0 → negative; the distance from the start is the same either way.
      { pos: Math.abs(el.scrollLeft), view: el.clientWidth, total: el.scrollWidth }
    : { pos: el.scrollTop, view: el.clientHeight, total: el.scrollHeight };
}

/** Which edges of `el` have content scrolled out of view. */
export function scrollEdges(el: HTMLElement, axis: ScrollAxis = 'vertical'): ScrollEdges {
  const { pos, view, total } = metrics(el, axis);
  return { start: pos > EDGE_SLACK, end: pos + view < total - EDGE_SLACK };
}

/** Thumb geometry for a track `trackLength` px long that follows `el`. */
export function scrollThumb(
  el: HTMLElement,
  trackLength: number,
  { axis = 'vertical', minSize = 16 }: { axis?: ScrollAxis; minSize?: number } = {},
): ScrollThumb {
  const { pos, view, total } = metrics(el, axis);
  const track = Math.max(0, trackLength);
  if (total <= view + EDGE_SLACK || view <= 0) return { size: track, offset: 0, scrollable: false };
  const size = Math.min(track, Math.max(minSize, (track * view) / total));
  const ratio = Math.min(1, Math.max(0, pos / (total - view)));
  return { size, offset: (track - size) * ratio, scrollable: true };
}

/**
 * Calls `onChange` now and whenever `el` scrolls, resizes, or its children
 * change size or are added / removed. Returns the clean-up function.
 */
export function watchScroll(el: HTMLElement, onChange: () => void): () => void {
  onChange();
  el.addEventListener('scroll', onChange, { passive: true });
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onChange()) : null;
  const observeChildren = () => {
    if (!ro) return;
    ro.disconnect();
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
  };
  observeChildren();
  const mo =
    typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => {
          observeChildren();
          onChange();
        })
      : null;
  mo?.observe(el, { childList: true });
  return () => {
    el.removeEventListener('scroll', onChange);
    ro?.disconnect();
    mo?.disconnect();
  };
}
