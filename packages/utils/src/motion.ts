/**
 * Motion helpers for the moves that have to run from code (Web Animations):
 * a list closing up, a box morphing to its new size, a number rolling. They
 * read the same motion tokens as the CSS recipes (styles/internal/Motion.module.css),
 * so code and CSS can never drift, and they do nothing under reduced motion
 * (the global CSS guard can't reach Web Animations).
 */

/** Fallbacks, used only where the token stylesheet is missing (tests, SSR). Keep in step with tokens/src/motion.json. */
export const MOTION_FALLBACK = {
  'duration-instant': '80ms',
  'duration-fast': '150ms',
  'duration-base': '250ms',
  'duration-slow': '350ms',
  'duration-slower': '400ms',
  'duration-slowest': '500ms',
  'duration-exit': '150ms',
  'easing-standard': 'cubic-bezier(0.22, 1, 0.36, 1)',
  'easing-swap': 'cubic-bezier(0.42, 0, 0.58, 1)',
  'easing-in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
  'easing-exit': 'cubic-bezier(0.4, 0, 1, 1)',
  'easing-spring': 'cubic-bezier(0.34, 1.36, 0.64, 1)',
  'stagger-tight': '40ms',
  'stagger-base': '80ms',
} as const;

/** Web Animation options (the second argument of `Element.animate`). */
export type MotionTimingOptions = Exclude<Parameters<Element['animate']>[1], number | undefined>;

export type MotionDuration = 'instant' | 'fast' | 'base' | 'slow' | 'slower' | 'slowest' | 'exit';
export type MotionEasing = 'standard' | 'swap' | 'in-out' | 'exit' | 'spring';

/** True when the person asked their system for less motion. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A CSS time ("250ms", or "0.25s" as browsers may serialize it) in ms. */
export const timeToMs = (value: string): number => {
  const v = value.trim();
  if (!v) return NaN;
  return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000;
};

const read = (el: Element | null | undefined, name: keyof typeof MOTION_FALLBACK): string => {
  const live = el && typeof getComputedStyle === 'function' ? getComputedStyle(el).getPropertyValue(`--orvain-motion-${name}`).trim() : '';
  return live || MOTION_FALLBACK[name];
};

/** A motion duration token in ms, read from `el`'s cascade (so themes and overrides apply). 0 under reduced motion. */
export function motionMs(el: Element | null | undefined, step: MotionDuration): number {
  if (prefersReducedMotion()) return 0;
  return timeToMs(read(el, `duration-${step}`)) || timeToMs(MOTION_FALLBACK[`duration-${step}`]);
}

/** A motion easing token, read from `el`'s cascade. */
export function motionEasing(el: Element | null | undefined, curve: MotionEasing = 'standard'): string {
  return read(el, `easing-${curve}`);
}

/** The stagger step in ms (`tight` 40ms between neighbours, `base` 80ms between bigger steps). */
export function motionStagger(el: Element | null | undefined, step: 'tight' | 'base' = 'tight'): number {
  return timeToMs(read(el, `stagger-${step}`));
}

/** Web Animation options for a recipe step: token duration + token easing, reduced motion respected. */
export function motionTiming(
  el: Element | null | undefined,
  step: MotionDuration = 'base',
  curve: MotionEasing = 'standard',
  extra: MotionTimingOptions = {},
): MotionTimingOptions {
  return { duration: motionMs(el, step), easing: motionEasing(el, curve), ...extra };
}

/** Where each keyed child of a list sits now (its visual top), for flipList. */
export type ListPositions = Map<string, { x: number; y: number }>;

export function measurePositions(container: Element | null | undefined, keyAttr: string): ListPositions {
  const out: ListPositions = new Map();
  container?.querySelectorAll<HTMLElement>(`[${keyAttr}]`).forEach((el) => {
    const r = el.getBoundingClientRect();
    out.set(el.getAttribute(keyAttr) ?? '', { x: r.left, y: r.top });
  });
  return out;
}

const FLIP_ID = 'orvain-flip';

/**
 * Slides the children that moved since `before` from their old place into
 * the new one (FLIP): a list closing up after a removal, rows reordering, a
 * chip making room. New children keep their own entrance. Uses `translate`,
 * which stays clear of entrance / exit animations on `transform`.
 */
export function flipList(
  container: Element | null | undefined,
  keyAttr: string,
  before: ListPositions,
  step: MotionDuration = 'base',
): void {
  if (!container || !before.size || prefersReducedMotion()) return;
  const items = Array.from(container.querySelectorAll<HTMLElement>(`[${keyAttr}]`));
  if (!items.length || typeof items[0]!.animate !== 'function') return;
  items.forEach((el) => el.getAnimations?.().forEach((a) => a.id === FLIP_ID && a.cancel()));
  const timing = motionTiming(container, step, 'standard');
  const after = measurePositions(container, keyAttr);
  items.forEach((el) => {
    const key = el.getAttribute(keyAttr) ?? '';
    const from = before.get(key);
    const to = after.get(key);
    if (!from || !to) return;
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    const a = el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], timing);
    a.id = FLIP_ID;
  });
}

/**
 * Morphs `el` from its previous size to its current one (card resize, a
 * panel whose content changed). Measure with getBoundingClientRect before
 * the change, then call this after the DOM updated.
 */
export function morphSize(el: HTMLElement | null | undefined, before: { width: number; height: number }, step: MotionDuration = 'base'): void {
  if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return;
  const r = el.getBoundingClientRect();
  if (Math.abs(r.width - before.width) < 1 && Math.abs(r.height - before.height) < 1) return;
  el.animate(
    [
      { width: `${before.width}px`, height: `${before.height}px` },
      { width: `${r.width}px`, height: `${r.height}px` },
    ],
    motionTiming(el, step, 'standard'),
  );
}

/**
 * Which way a changed value moves, for `--motion-dir` on swap and digit
 * recipes: 1 when it went up (rises into place), -1 when it went down.
 */
export const motionDir = (next: number, prev: number): 1 | -1 => (next >= prev ? 1 : -1);

/**
 * The digits of `next` that differ from `prev`, position by position from
 * the right, so only those carry the `digit` recipe.
 */
export function changedDigits(prev: string, next: string): boolean[] {
  const out = new Array<boolean>(next.length).fill(false);
  for (let i = 1; i <= next.length; i += 1) {
    const a = prev[prev.length - i];
    const b = next[next.length - i];
    out[next.length - i] = a !== b;
  }
  return out;
}
