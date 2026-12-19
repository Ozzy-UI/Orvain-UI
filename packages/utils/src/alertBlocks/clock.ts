/**
 * Shared plumbing of the alert, toast and insight blocks. Framework free and markup free: one clock for every
 * timer on the page, the Alt+T / F6 jump to the newest toast, a visibility watcher and the swipe gesture.
 * The views (React and Vue) draw everything; the machines next to this file hold the state.
 */

import type { HoldClock } from '../clock';
import { motionEasing, motionMs } from '../motion';
export { prefersReducedMotion as reducedMotion } from '../progress/core';

export const raf2 = (f: () => void): void => {
  requestAnimationFrame(() => requestAnimationFrame(f));
};

let uidN = 0;
export const uid = (p = 'u'): string => `${p}${++uidN}`;

/** A tiny observable: `subscribe` / `getSnapshot` fit React's useSyncExternalStore and a Vue ref alike. */
export class Store<S> {
  protected snap: S;
  private subs = new Set<() => void>();
  constructor(initial: S) {
    this.snap = initial;
  }
  getSnapshot = (): S => this.snap;
  subscribe = (fn: () => void): (() => void) => {
    this.subs.add(fn);
    return () => {
      this.subs.delete(fn);
    };
  };
  protected set(patch: Partial<S>): void {
    this.snap = { ...this.snap, ...patch };
    this.subs.forEach((f) => f());
  }
}

/* ── one clock for every timer, and the Alt+T / F6 jump ─────────────────────────────────────────── */

/** Anything with a timer: the alerts, the toasters, the island, the tray and the insight queue. */
export interface Ticker {
  tick(dt: number): void;
  /** The hover / focus / visibility rule of the block (`watchVisible` and `swipe` write to it). */
  clock?: HoldClock;
  alive?(): boolean;
  focusNewest?(prev: Element | null): void;
}

const TICKERS: Ticker[] = [];
let activeT: Ticker | null = null;
let loopId = 0;
let lastT = 0;
let keyOn = false;

const loop = (t: number) => {
  const dt = Math.min(100, t - lastT);
  lastT = t;
  [...TICKERS].forEach((x) => {
    try {
      x.tick(dt);
    } catch {
      /* a block that is mid-teardown */
    }
  });
  loopId = TICKERS.length ? requestAnimationFrame(loop) : 0;
};

const onKey = (e: KeyboardEvent) => {
  if (!((e.altKey && e.code === 'KeyT') || e.key === 'F6')) return;
  const cands = TICKERS.filter((x) => x.focusNewest && x.alive?.());
  const t = activeT && cands.includes(activeT) ? activeT : (cands.find((x) => x.clock?.vis) ?? cands[0]);
  if (!t) return;
  e.preventDefault();
  t.focusNewest?.(document.activeElement);
};

/** Starts a ticker; returns what stops it. */
export function addTicker(t: Ticker): () => void {
  TICKERS.push(t);
  if (!loopId) {
    lastT = performance.now();
    loopId = requestAnimationFrame(loop);
  }
  if (!keyOn) {
    document.addEventListener('keydown', onKey);
    keyOn = true;
  }
  return () => {
    const k = TICKERS.indexOf(t);
    if (k > -1) TICKERS.splice(k, 1);
    if (activeT === t) activeT = null;
    if (!TICKERS.length && keyOn) {
      document.removeEventListener('keydown', onKey);
      keyOn = false;
    }
  };
}

/** Marks the ticker as the one Alt+T / F6 should reach. */
export function setActiveTicker(t: Ticker | null): void {
  activeT = t;
}

/** Keeps `obj.vis` true while `el` is on screen, so off-screen blocks neither run timers nor take the shortcut; `onSeen` fires each time it comes into view. */
export function watchVisible(obj: HoldClock, el: Element): () => void {
  obj.vis = false;
  if (typeof IntersectionObserver === 'undefined') {
    obj.vis = true;
    return () => {};
  }
  const io = new IntersectionObserver(
    (es) => {
      obj.vis = es[es.length - 1]?.isIntersecting ?? false;
      if (obj.vis && obj.onSeen) obj.onSeen();
    },
    { threshold: 0.25 },
  );
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Swipe sideways to throw a node away. `ctl.drag` is true while the pointer is down; `dragClass` is the class the
 * node wears meanwhile. Returns what removes the listeners.
 */
export function swipe(
  n: HTMLElement,
  ctl: { drag: boolean },
  dragClass: string,
  onOut: (dir: 1 | -1) => void,
): () => void {
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest('button')) return;
    const x0 = e.clientX;
    const t0 = performance.now();
    let dx = 0;
    try {
      n.setPointerCapture(e.pointerId);
    } catch {
      /* not capturable */
    }
    ctl.drag = true;
    const mv = (ev: PointerEvent) => {
      dx = ev.clientX - x0;
      if (Math.abs(dx) > 3) {
        n.classList.add(dragClass);
        n.style.translate = `${dx}px 0`;
        n.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / 260));
      }
    };
    const up = () => {
      n.removeEventListener('pointermove', mv);
      n.removeEventListener('pointerup', up);
      n.removeEventListener('pointercancel', up);
      ctl.drag = false;
      n.classList.remove(dragClass);
      const v = Math.abs(dx) / Math.max(1, performance.now() - t0);
      if (Math.abs(dx) > 80 || (v > 0.6 && Math.abs(dx) > 24)) onOut(dx > 0 ? 1 : -1);
      else {
        n.style.translate = '';
        n.style.opacity = '';
      }
    };
    n.addEventListener('pointermove', mv);
    n.addEventListener('pointerup', up);
    n.addEventListener('pointercancel', up);
  };
  n.addEventListener('pointerdown', down);
  return () => n.removeEventListener('pointerdown', down);
}

/** Animates a container's height from `from` px to what it is now (used when its content swaps). */
export function heightFrom(el: HTMLElement, from: number, clip = true): () => void {
  const to = el.offsetHeight;
  if (from === to) return () => {};
  el.style.transition = 'none';
  el.style.height = `${from}px`;
  if (clip) {
    el.style.overflow = 'clip';
    el.style.overflowClipMargin = '24px';
  }
  void el.offsetHeight;
  const ms = motionMs(el, 'slow');
  el.style.transition = `height ${ms}ms ${motionEasing(el, 'standard')}`;
  el.style.height = `${to}px`;
  const id = setTimeout(() => {
    el.style.height = '';
    el.style.overflow = '';
    el.style.transition = '';
  }, ms);
  return () => clearTimeout(id);
}
