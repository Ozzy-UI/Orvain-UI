/**
 * Navigation maths shared by the tab-menu blocks: where an indicator sits, how it
 * moves, which links fold into "More", where a floating card goes, and which
 * section a scroll position is reading. No markup; the React and Vue views draw
 * the links and call these with the elements they own.
 */

import { motionEasing, motionMs } from '../motion';

export interface NavBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** True when an element is drawn: not `hidden`, not `display: none` (jsdom has no layout, so it asks `checkVisibility` where it exists). */
export function navVisible(el: HTMLElement | null | undefined): el is HTMLElement {
  if (!el || el.hidden) return false;
  return typeof el.checkVisibility === 'function' ? el.checkVisibility() : el.offsetParent !== null;
}

export type NavShape = 'pill' | 'bar' | 'barWide' | 'tick' | 'headline';

/** Where `el` sits inside `host`, in host pixels (padding-edge origin). */
export function relBox(el: Element, host: Element): NavBox {
  const a = host.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const h = host as HTMLElement;
  return { x: b.left - a.left - (h.clientLeft || 0), y: b.top - a.top - (h.clientTop || 0), w: b.width, h: b.height };
}

/** The indicator's box for a link's box: a full pill, a bar on the rule (`thick` px, default 3), a spine tick, a short headline bar. */
export function shapeBox(shape: NavShape, r: NavBox, padLeft = 12, thick = 3): NavBox {
  switch (shape) {
    case 'bar':
      return { x: r.x + 10, y: r.y + r.h - thick, w: Math.max(8, r.w - 20), h: thick };
    case 'barWide':
      return { x: r.x, y: r.y + r.h - thick, w: r.w, h: thick };
    case 'tick':
      return { x: 12, y: r.y + 10, w: 2, h: r.h - 20 };
    case 'headline':
      return { x: r.x + padLeft, y: r.y + r.h - 5, w: 18, h: 3 };
    default:
      return r;
  }
}

const timers = new WeakMap<HTMLElement, number>();
const lastBox = new WeakMap<HTMLElement, NavBox>();

/** Moves an indicator to a box. `snap` jumps without animating; the first placement always snaps. */
export function placeIndicator(g: HTMLElement, r: NavBox, snap = false): void {
  window.clearTimeout(timers.get(g));
  const jump = snap || g.dataset.on !== 'true';
  if (jump) g.style.transition = 'none';
  else g.style.transition = '';
  g.style.width = `${r.w}px`;
  g.style.height = `${r.h}px`;
  g.style.transform = `translate(${r.x}px, ${r.y}px)`;
  if (jump) {
    void g.offsetWidth;
    g.style.transition = '';
  }
  g.dataset.on = 'true';
  lastBox.set(g, r);
}

/** The elastic move: the bar stretches to cover both links, then its tail catches up. */
export function placeIndicatorElastic(g: HTMLElement, r: NavBox, reducedMotion: boolean): void {
  const p = lastBox.get(g);
  window.clearTimeout(timers.get(g));
  if (!p || reducedMotion || Math.abs(p.y - r.y) > 2 || g.dataset.on !== 'true') {
    g.style.transition = '';
    placeIndicator(g, r);
    return;
  }
  const x = Math.min(p.x, r.x);
  const w = Math.max(p.x + p.w, r.x + r.w) - x;
  const tail = motionMs(g, 'fast');
  const exit = motionEasing(g, 'exit');
  g.style.transition = `transform ${tail}ms ${exit}, width ${tail}ms ${exit}`;
  g.style.width = `${w}px`;
  g.style.height = `${r.h}px`;
  g.style.transform = `translate(${x}px, ${r.y}px)`;
  lastBox.set(g, r);
  timers.set(
    g,
    window.setTimeout(() => {
      const settle = motionMs(g, 'slow');
      const std = motionEasing(g, 'standard');
      g.style.transition = `transform ${settle}ms ${std}, width ${settle}ms ${std}`;
      g.style.width = `${r.w}px`;
      g.style.transform = `translate(${r.x}px, ${r.y}px)`;
    }, tail),
  );
}

export function hideIndicator(g: HTMLElement | null | undefined): void {
  if (!g) return;
  g.dataset.on = 'false';
  /* once it has faded, park it at the origin: a hidden wash left where it last was would still count
     as content past the card when the width narrows (the next placement jumps, so nothing glides from here) */
  window.clearTimeout(timers.get(g));
  timers.set(
    g,
    window.setTimeout(() => {
      if (g.dataset.on === 'true') return;
      g.style.width = '0px';
      g.style.height = '0px';
      g.style.transform = 'translate(0px, 0px)';
    }, 220),
  );
}

/** "1,284": counts are grouped the way the page is written. */
export function formatNavCount(n: number): string {
  return Number(n).toLocaleString('en-US');
}

/** Arrow-key move through a nav's links: next index, or null when the key is not for the list. */
export function navKeyIndex(key: string, index: number, length: number, orientation: 'horizontal' | 'vertical'): number | null {
  if (length <= 0 || index < 0) return null;
  const fwd = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
  const back = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
  if (key === fwd) return (index + 1) % length;
  if (key === back) return (index - 1 + length) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return null;
}

export interface FoldItem {
  id: string;
  el: HTMLElement;
}

/**
 * Folds links into "More" from the end until the row is one line, never the
 * current one. Works on the live elements (it sets `hidden` as it measures) and
 * returns the ids that ended up hidden.
 */
export function foldToFit(o: { items: FoldItem[]; more: HTMLElement; current: string | null; fits: () => boolean }): string[] {
  o.items.forEach((x) => {
    x.el.hidden = false;
  });
  o.more.hidden = true;
  if (!o.fits()) {
    o.more.hidden = false;
    for (const x of [...o.items].reverse()) {
      if (o.fits()) break;
      if (x.id !== o.current) x.el.hidden = true;
    }
  }
  return o.items.filter((x) => x.el.hidden).map((x) => x.id);
}

/** True when every visible link shares one line and nothing overflows the track. */
export function rowFits(trk: HTMLElement, links: HTMLElement[]): boolean {
  const vis = links.filter((c) => !c.hidden);
  if (!vis.length) return true;
  const top = vis[0]!.offsetTop;
  return vis.every((c) => Math.abs(c.offsetTop - top) < 4) && trk.scrollWidth <= trk.clientWidth + 1;
}

export type FloatSide = 'top' | 'bottom' | 'left' | 'right';

const FLIP: Record<FloatSide, FloatSide> = { right: 'left', left: 'right', top: 'bottom', bottom: 'top' };

/** A tooltip's spot beside an anchor: flips to the other side when it does not fit, then shifts inside the bounds. */
export function placeNavFloating(
  anchor: NavBox,
  size: { w: number; h: number },
  bounds: { w: number; h: number },
  side: FloatSide,
  gap = 8,
  pad = 6,
): { x: number; y: number; side: FloatSide } {
  const box = (s: FloatSide) => {
    if (s === 'right') return { x: anchor.x + anchor.w + gap, y: anchor.y + anchor.h / 2 - size.h / 2 };
    if (s === 'left') return { x: anchor.x - gap - size.w, y: anchor.y + anchor.h / 2 - size.h / 2 };
    if (s === 'bottom') return { x: anchor.x + anchor.w / 2 - size.w / 2, y: anchor.y + anchor.h + gap };
    return { x: anchor.x + anchor.w / 2 - size.w / 2, y: anchor.y - gap - size.h };
  };
  const fits = (b: { x: number; y: number }) => b.x >= pad && b.y >= pad && b.x + size.w <= bounds.w - pad && b.y + size.h <= bounds.h - pad;
  let b = box(side);
  let used = side;
  if (!fits(b)) {
    const f = box(FLIP[side]);
    if (fits(f)) {
      b = f;
      used = FLIP[side];
    }
  }
  return { x: Math.max(pad, Math.min(b.x, bounds.w - size.w - pad)), y: Math.max(pad, Math.min(b.y, bounds.h - size.h - pad)), side: used };
}

/** A panel under its trigger, left-, centre- or right-aligned, kept inside the bounds. */
export function placeBelow(
  anchor: NavBox,
  size: { w: number; h: number },
  bounds: { w: number },
  align: 'start' | 'end' | 'center' = 'end',
  gap = 8,
): { x: number; y: number; ox: number } {
  let x = align === 'start' ? anchor.x : align === 'center' ? anchor.x + anchor.w / 2 - size.w / 2 : anchor.x + anchor.w - size.w;
  x = Math.max(0, Math.min(x, bounds.w - size.w));
  return { x, y: anchor.y + anchor.h + gap, ox: anchor.x + anchor.w / 2 - x };
}

/** A panel beside its trigger (a sidebar flyout); it moves up when it would leave the bounds. */
export function placeBeside(anchor: NavBox, size: { w: number; h: number }, bounds: { h: number }, gap = 10, pad = 8): { x: number; y: number; oy: number } {
  const y = Math.max(pad, Math.min(anchor.y - 6, bounds.h - size.h - pad));
  return { x: anchor.x + anchor.w + gap, y, oy: anchor.y + anchor.h / 2 - y };
}

/** Which section a scroll position is reading, and how far through it. `tops` are the sections' offsetTops. */
export function scrollSpy(tops: number[], heights: number[], scrollTop: number, offset: number): { index: number; progress: number } {
  const y = scrollTop + offset;
  let index = 0;
  tops.forEach((t, i) => {
    if (t <= y + 4) index = i;
  });
  const progress = Math.max(0, Math.min(1, (y - (tops[index] ?? 0)) / Math.max(1, heights[index] ?? 1)));
  return { index, progress };
}

/** Sum of the counts of some ids. */
export function sumCounts(counts: Record<string, number | undefined>, ids: readonly string[]): number {
  return ids.reduce((s, id) => s + (counts[id] ?? 0), 0);
}

/** A title rolls up when you go on to a later section and down when you go back. */
export function rollDirection(from: number, to: number): 'up' | 'down' {
  return to >= from ? 'up' : 'down';
}
