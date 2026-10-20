import { prefersReducedMotion } from './exitAnimation';

/** Visual top of each keyed child on screen (a stack anchored to the bottom
 *  edge moves its own box, so its children are not measured against it). */
export type ListPositions = Map<string, number>;

const SLIDE_ID = 'ods-slide-list';

/** A CSS time ("220ms", or "0.22s" as browsers may serialize a registered token) in ms. */
const toMs = (value: string) => {
  const v = value.trim();
  return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000;
};

/** Reads where each `[keyAttr]` child of `container` currently sits (moving ones included). */
export function measureList(container: HTMLElement | null, keyAttr: string): ListPositions {
  const out: ListPositions = new Map();
  if (!container) return out;
  container.querySelectorAll<HTMLElement>(`[${keyAttr}]`).forEach((el) => {
    out.set(el.getAttribute(keyAttr) ?? '', el.getBoundingClientRect().top);
  });
  return out;
}

/**
 * Slides the children that moved since `before` was measured from their old
 * place into the new one (FLIP), so a stack closes up or makes room smoothly
 * instead of jumping. New children are left to their own entrance.
 */
export function slideList(container: HTMLElement | null, keyAttr: string, before: ListPositions): void {
  if (!container || !before.size || prefersReducedMotion()) return;
  const items = Array.from(container.querySelectorAll<HTMLElement>(`[${keyAttr}]`));
  if (!items.length || typeof items[0]!.animate !== 'function') return;
  // A slide still running would skew the new layout: measure without it.
  items.forEach((el) => el.getAnimations().forEach((a) => a.id === SLIDE_ID && a.cancel()));
  const style = getComputedStyle(container);
  const duration = toMs(style.getPropertyValue('--orvain-motion-duration-base')) || 220; /* motion.duration.base */
  const easing = style.getPropertyValue('--orvain-motion-easing-in-out').trim() || 'cubic-bezier(0.65, 0, 0.35, 1)'; /* motion.easing.inOut */
  const after = measureList(container, keyAttr);
  items.forEach((el) => {
    const key = el.getAttribute(keyAttr) ?? '';
    const from = before.get(key);
    const to = after.get(key);
    if (from === undefined || to === undefined || Math.abs(from - to) < 0.5) return;
    // `translate` stays clear of the entrance / exit animations, which use `transform`.
    const slide = el.animate([{ translate: `0 ${from - to}px` }, { translate: '0 0' }], { duration, easing });
    slide.id = SLIDE_ID;
  });
}
