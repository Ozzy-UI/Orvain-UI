/** DOM helpers of the radio blocks (a sliding pane, a tag that flies between rows). Browser only. */
import { motionTiming } from './motion';

/** Sizes a pane to the checked child of `box` and moves it there. */
export function placePane(box: HTMLElement | null, pane: HTMLElement | null, instant = false): void {
  if (!box || !pane) return;
  const on = box.querySelector<HTMLElement>('[aria-checked="true"]');
  if (!on || !on.offsetWidth) return;
  if (instant) pane.style.transition = 'none';
  pane.style.width = `${on.offsetWidth}px`;
  pane.style.height = `${on.offsetHeight}px`;
  pane.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
  if (instant) {
    void pane.offsetWidth;
    pane.style.transition = '';
  }
}

/** Keeps the pane under the checked child when the box resizes. Returns the cleanup. */
export function watchPane(box: HTMLElement | null, pane: HTMLElement | null): () => void {
  placePane(box, pane, true);
  if (!box || typeof ResizeObserver !== 'function') return () => undefined;
  const ro = new ResizeObserver(() => placePane(box, pane, true));
  ro.observe(box);
  return () => ro.disconnect();
}

/** Where an element sits inside `root`, in px. */
export function spotOf(el: HTMLElement, root: HTMLElement): { x: number; y: number } {
  const a = el.getBoundingClientRect();
  const b = root.getBoundingClientRect();
  return { x: a.left - b.left, y: a.top - b.top };
}

/** Animates `el` from where it was (`from`, inside `root`) to where it is now. */
export function flyFrom(el: HTMLElement, from: { x: number; y: number }, root: HTMLElement, instant = false): void {
  if (instant || typeof el.animate !== 'function') return;
  const to = spotOf(el, root);
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  if (!dx && !dy) return;
  el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], motionTiming(el, 'slowest', 'standard'));
}
