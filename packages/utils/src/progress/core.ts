/**
 * Shared state, maths and keyboard models of the progress blocks (compression,
 * spending, graph, intensity, gauge, usage against a target, readings).
 *
 * Nothing in here draws: the React and Vue views render the markup and call
 * these functions for the numbers, the keys and the clocks, so the two
 * frameworks cannot drift apart.
 */
import { clamp } from '../helpers';

/** Looks a `data.progress.*` string up. */
export type ProgressTranslate = (key: string, vars?: Record<string, string | number>) => string;

/** Adapts a typed translator (`useMessages(enDataProgress)`) to the blocks' string-keyed one. */
export function progressTranslator(t: (key: never, values?: Record<string, string | number>) => string): ProgressTranslate {
  return (key, vars) => (t as (key: string, values?: Record<string, string | number>) => string)(key, vars);
}

/** BCP 47 language the figures and dates are written in. */
export const PROGRESS_LOCALE = 'en-US';

export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── tiny store: the state of a block that has timers ── */

export interface ProgressStore<S> {
  get: () => S;
  /** Merges a patch (or replaces the state with what the function returns). */
  set: (next: Partial<S> | ((state: S) => S)) => void;
  subscribe: (listener: () => void) => () => void;
}

/** A framework-free state container. React reads it with `useSyncExternalStore`, Vue with a shallow ref. */
export function createProgressStore<S extends object>(initial: S): ProgressStore<S> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (next) => {
      const value = typeof next === 'function' ? next(state) : { ...state, ...next };
      if (Object.is(value, state)) return;
      state = value;
      listeners.forEach((fn) => fn());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/* ── the animation clock ── */

export interface ProgressClock {
  start: () => void;
  stop: () => void;
  readonly running: boolean;
}

/** Calls `tick(dtMs)` every frame (a long frame counts as at most 100 ms) between `start()` and `stop()`. */
export function createProgressClock(tick: (dt: number) => void): ProgressClock {
  let token = 0;
  let last = 0;
  let running = false;
  const frame = (id: number) => (now: number) => {
    if (id !== token) return;
    const dt = Math.min(100, now - last);
    last = now;
    tick(dt);
    if (id === token && running) requestAnimationFrame(frame(id));
  };
  return {
    start: () => {
      if (running || typeof requestAnimationFrame !== 'function') return;
      running = true;
      token += 1;
      last = typeof performance !== 'undefined' ? performance.now() : 0;
      requestAnimationFrame(frame(token));
    },
    stop: () => {
      running = false;
      token += 1;
    },
    get running() {
      return running;
    },
  };
}

/** A clocked 0 to 1 value, for a one-off sweep (the spokes growing). It rests at 1. */
export interface ProgressTween {
  store: ProgressStore<{ k: number }>;
  /** Plays 0 to 1 over `ms` (at once under reduced motion). */
  run: (ms: number) => void;
  destroy: () => void;
}

export function createProgressTween(): ProgressTween {
  const store = createProgressStore({ k: 1 });
  let elapsed = 0;
  let total = 1;
  const clock = createProgressClock((dt) => {
    elapsed += dt;
    const k = Math.min(1, elapsed / total);
    store.set({ k });
    if (k >= 1) clock.stop();
  });
  return {
    store,
    run: (ms) => {
      if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
        store.set({ k: 1 });
        return;
      }
      elapsed = 0;
      total = ms;
      store.set({ k: 0 });
      clock.start();
    },
    destroy: () => clock.stop(),
  };
}

/* ── text ── */

export interface DashPart {
  text: string;
  /** An en dash: Satoshi draws it as long as an em dash, so the view narrows it. */
  dash: boolean;
}

/** Splits text around its en dashes so the view can draw them narrow. */
export function progressDashParts(text: string): DashPart[] {
  return text
    .split(/(–)/)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, dash: part === '–' }));
}

/* ── keyboard and pointer models ── */

export interface SliderRange {
  min: number;
  max: number;
  step: number;
  /** Shift+arrow and Page keys. Default `step * 10`. */
  page?: number;
}

/** The value a slider key moves to (APG slider), or null when the key does nothing. */
export function sliderKeyValue(key: string, shiftKey: boolean, value: number, range: SliderRange): number | null {
  const big = range.page ?? range.step * 10;
  let next: number;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      next = value + (shiftKey ? big : range.step);
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      next = value - (shiftKey ? big : range.step);
      break;
    case 'PageUp':
      next = value + big;
      break;
    case 'PageDown':
      next = value - big;
      break;
    case 'Home':
      next = range.min;
      break;
    case 'End':
      next = range.max;
      break;
    default:
      return null;
  }
  return clamp(next, range.min, range.max);
}

/** The value under the pointer on a track that keeps `inset` px free at both ends for the knob. */
export function sliderPointerValue(clientX: number, rect: { left: number; width: number }, range: SliderRange, inset = 16): number {
  const f = clamp((clientX - rect.left - inset) / Math.max(1, rect.width - 2 * inset), 0, 1);
  return clamp(Math.round((range.min + f * (range.max - range.min)) / range.step) * range.step, range.min, range.max);
}

/** Where a tooltip sits over a bar: centred on it, kept inside the card, flipped below when there is no room above. */
export function progressTipPosition(card: { left: number; top: number; width: number }, anchor: { left: number; width: number; bottom: number }, bar: { top: number }, tip: { width: number; height: number }) {
  const maxWidth = card.width - 16;
  let left = anchor.left - card.left + anchor.width / 2 - tip.width / 2;
  left = clamp(left, 8, Math.max(8, card.width - tip.width - 8));
  let top = bar.top - card.top - tip.height - 8;
  if (top < 8) top = anchor.bottom - card.top + 10;
  return { left, top, maxWidth };
}

/** How long a held button waits before it repeats, and the repeat interval, in ms. */
export const PROGRESS_HOLD = { delay: 380, every: 70 } as const;

/** A client point mapped into an SVG's view box (the svg fills its box at the view box's aspect ratio). */
export function progressViewPoint(clientX: number, clientY: number, rect: { left: number; top: number; width: number; height: number }, viewWidth: number, viewHeight: number) {
  return { x: ((clientX - rect.left) * viewWidth) / (rect.width || 1), y: ((clientY - rect.top) * viewHeight) / (rect.height || 1) };
}
