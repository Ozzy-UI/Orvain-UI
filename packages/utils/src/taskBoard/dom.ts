/**
 * The task board's DOM side (React + Vue): pointer drag with a placeholder
 * that opens where the card will land, FLIP so cards slide from where they
 * were, and the small motions (numbers that tick, progress that fills in the
 * first time the board is seen). Nothing here changes the board's data: a
 * drop calls `onDrop`, the component updates the model and re-renders.
 *
 * DOM contract (set by the components):
 *   [data-tb-col="<id>"]        a column        [data-tb-list="<id>"]  its card list
 *   [data-tb-card="<id>"]       a card          [data-tb-grip]         touch drag handle
 *   [data-tb-colsel="<id>"]     a column switch (segment, meter) that takes drops
 *   [data-tb-drop="<id>"]       a folded column header that takes drops
 *   [data-tb-add]               the column's add button 
 *   [data-tb-pg] / [data-tb-ring] / [data-tb-tk]   progress line, ring, ticking number
 */

import { type MotionDuration, type MotionTimingOptions, motionMs, motionStagger, motionTiming, prefersReducedMotion } from '../motion';

/** Token timing for one move: the step's duration and the standard easing, both read from the element. */
const tm = (el: Element, step: MotionDuration, extra: MotionTimingOptions = {}) => motionTiming(el, step, 'standard', extra);
type Frames = Parameters<HTMLElement['animate']>[0];
type FrameOptions = Parameters<HTMLElement['animate']>[1];
const animate = (el: Element, frames: Frames, options: FrameOptions) =>
  typeof (el as HTMLElement).animate === 'function' ? (el as HTMLElement).animate(frames, options) : null;

/* ── FLIP ─────────────────────────────────────────────────────────────── */

export type TaskBoardRects = Record<string, DOMRect>;

export function taskBoardRects(root: HTMLElement | null): TaskBoardRects {
  const out: TaskBoardRects = {};
  root?.querySelectorAll<HTMLElement>('[data-tb-card]').forEach((c) => {
    out[c.dataset.tbCard!] = c.getBoundingClientRect();
  });
  return out;
}

/**
 * Slide every card from its old box to its new one. `dropId` + `from` land a
 * dropped card from where the ghost was: one calm slide, no turn and no overshoot.
 */
export function taskBoardFlip(
  root: HTMLElement | null,
  before: TaskBoardRects,
  options: { dropId?: string | null; from?: DOMRect | null; enter?: string | null } = {},
) {
  if (!root || prefersReducedMotion()) return;
  root.querySelectorAll<HTMLElement>('[data-tb-card]').forEach((c) => {
    const id = c.dataset.tbCard!;
    const b = c.getBoundingClientRect();
    if (!b.width) return;
    if (id === options.dropId && options.from) {
      const a = options.from;
      const frames: Frames = [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }];
      animate(c, frames, tm(c, 'slow'));
      return;
    }
    if (id === options.enter) {
      animate(c, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], tm(c, 'slow'));
      return;
    }
    const a = before[id];
    if (!a) return;
    const dx = a.left - b.left;
    const dy = a.top - b.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
    animate(c, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], tm(c, 'slow'));
  });
}

/** The draft opening (from the add row's height) and closing. */
export function taskBoardDraftIn(draft: HTMLElement | null, fromHeight = 0) {
  if (!draft || prefersReducedMotion()) return;
  const h = draft.offsetHeight;
  animate(draft, [{ height: `${fromHeight}px`, opacity: fromHeight ? 0.55 : 0 }, { height: `${h}px`, opacity: 1 }], tm(draft, 'slow'));
  Array.from(draft.querySelectorAll('[data-tb-draft-row]')).forEach((n, i) =>
    animate(n, [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], tm(n, 'base', { delay: motionMs(n, 'instant') + i * motionStagger(n, 'tight'), fill: 'backwards' })),
  );
}
export function taskBoardDraftOut(draft: HTMLElement | null, toHeight: number): Promise<void> {
  if (!draft || prefersReducedMotion()) return Promise.resolve();
  const a = animate(draft, [{ height: `${draft.offsetHeight}px`, opacity: 1 }, { height: `${toHeight}px`, opacity: 0 }], tm(draft, 'fast', { fill: 'forwards' }));
  return a ? a.finished.then(() => undefined, () => undefined) : Promise.resolve();
}
/** The new card rising out of the draft. */
export function taskBoardAddedFrom(card: HTMLElement | null, draftTop: number) {
  if (!card || prefersReducedMotion()) return;
  const r = card.getBoundingClientRect();
  animate(card, [{ transform: `translateY(${draftTop - r.top}px) scale(.985)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], tm(card, 'slower'));
}

/* ── small motions ────────────────────────────────────────────────────── */

export interface TaskBoardMotion {
  /** Call after every render: ticks changed numbers, fills grown progress. */
  update(): void;
  destroy(): void;
}

export function createTaskBoardMotion(root: HTMLElement): TaskBoardMotion {
  const ticks: Record<string, string> = {};
  const fills: Record<string, number> = {};
  let seen = false;
  const fill = (n: HTMLElement, from: number, delay: number) => {
    if (prefersReducedMotion()) return;
    if (n.dataset.tbPg !== undefined) {
      const segs = Array.from(n.children) as HTMLElement[];
      const done = segs.filter((s) => s.dataset.on !== undefined).length;
      segs.forEach((s, i) => {
        if (i >= from && i < done)
          animate(s, [{ transform: 'scaleX(0)' }, { transform: 'none' }], tm(s, 'slowest', { delay: delay + (i - from) * motionStagger(s, 'base'), fill: 'backwards' }));
      });
    } else {
      /* the ring's value arc: the shared ProgressRing draws the track, then the arc */
      const c = n.querySelector('svg > circle:nth-of-type(2)');
      const C = Number(n.dataset.c);
      if (!c || !C) return;
      const to = Number(c.getAttribute('stroke-dashoffset'));
      animate(c, [{ strokeDashoffset: C * (1 - from) }, { strokeDashoffset: to }], tm(c, 'slowest', { delay, fill: 'backwards', duration: motionMs(c, 'slowest') * 1.4 }));
    }
  };
  const level = (n: HTMLElement) =>
    n.dataset.tbPg !== undefined ? n.querySelectorAll('[data-on]').length : Number(n.dataset.f ?? 0);
  const key = (n: HTMLElement) => n.dataset.tbPg || n.dataset.tbRing || '';
  const update = () => {
    root.querySelectorAll<HTMLElement>('[data-tb-tk]').forEach((n) => {
      const k = n.dataset.tbTk!;
      const v = n.textContent ?? '';
      if (ticks[k] !== undefined && ticks[k] !== v && !prefersReducedMotion())
        animate(n, [{ transform: 'translateY(75%)', opacity: 0 }, { transform: 'none', opacity: 1 }], tm(n, 'slow'));
      ticks[k] = v;
    });
    root.querySelectorAll<HTMLElement>('[data-tb-pg], [data-tb-ring]').forEach((n) => {
      const k = key(n);
      const cur = level(n);
      const was = fills[k];
      if (seen && was !== undefined && was < cur) fill(n, was, 0);
      fills[k] = cur;
    });
  };
  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io?.disconnect();
        seen = true;
        root.querySelectorAll<HTMLElement>('[data-tb-pg], [data-tb-ring]').forEach((n, i) => fill(n, 0, 120 + i * 40));
      },
      { threshold: 0.15 },
    );
    io.observe(root);
  } else seen = true;
  update();
  return { update, destroy: () => io?.disconnect() };
}

/* ── pointer drag ─────────────────────────────────────────────────────── */

export interface TaskBoardDragClasses {
  /** On the fixed layer that carries the ghost (also the look's class, for its tokens). */
  layer: string;
  ghost: string;
  /** Ghost shrunk on a narrow board. */
  small: string;
  /** The card left behind while it is dragged (hidden). */
  source: string;
  placeholder: string;
  /** Column under the pointer. */
  over: string;
  /** Column switch / folded header under the pointer. */
  hot: string;
  /** On <body> while dragging (cursor). */
  dragging: string;
}

export interface TaskBoardDragOptions {
  classes: TaskBoardDragClasses;
  /** Custom properties the ghost needs from the board (it is drawn outside it). */
  layerStyle?: () => Record<string, string>;
  isCompact: () => boolean;
  /** Return false to refuse (e.g. a card is keyboard-lifted). */
  canStart: (id: string) => boolean;
  onStart: (id: string) => void;
  /** The column under the pointer changed (a column, or its switch); `null` when the drag ends. */
  onTarget?: (column: string | null) => void;
  onDrop: (id: string, column: string, neighbours: { next: string | null; prev: string | null }, viaSwitch: boolean, ghost: DOMRect) => void;
  onCancel: (id: string) => void;
}

export interface TaskBoardDrag {
  /** True while a drag is under way (the click after it is swallowed). */
  active(): boolean;
  cancel(): void;
  /** New options (labels, callbacks) after a re-render. */
  update(options: TaskBoardDragOptions): void;
  destroy(): void;
}

interface Pending {
  id: string;
  card: HTMLElement;
  x0: number;
  y0: number;
  x: number;
  y: number;
  pid: number;
  started: boolean;
  ox: number;
  oy: number;
  ph?: HTMLElement;
  layer?: HTMLElement;
  g?: HTMLElement;
  raf?: number;
  tab?: string | null;
  target?: string | null;
}

export function attachTaskBoardDrag(root: HTMLElement, options: TaskBoardDragOptions): TaskBoardDrag {
  let o = options;
  let P: Pending | null = null;
  let swallow = false;
  const cls = () => o.classes;

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || P) return;
    const target = e.target as HTMLElement;
    const card = target.closest<HTMLElement>('[data-tb-card]');
    if (!card || !root.contains(card)) return;
    const onGrip = target.closest('[data-tb-grip]');
    if (e.pointerType !== 'mouse' && !onGrip) return;
    if (!onGrip && target.closest('button, a, input, textarea, [role="menu"]')) return;
    const id = card.dataset.tbCard!;
    if (!o.canStart(id)) return;
    P = { id, card, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, pid: e.pointerId, started: false, ox: 0, oy: 0 };
    if (onGrip) e.preventDefault();
  };
  const onMove = (e: PointerEvent) => {
    if (!P || e.pointerId !== P.pid) return;
    P.x = e.clientX;
    P.y = e.clientY;
    if (!P.started) {
      if (Math.hypot(P.x - P.x0, P.y - P.y0) < 5) return;
      start();
    }
    e.preventDefault();
    hitTest();
  };
  const onUp = (e: PointerEvent) => {
    if (!P || e.pointerId !== P.pid) return;
    if (P.started) end();
    P = null;
  };
  const onCancelEvt = (e: PointerEvent) => {
    if (P && e.pointerId === P.pid) {
      if (P.started) cancel();
      P = null;
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && P?.started) {
      e.preventDefault();
      e.stopPropagation();
      cancel();
    }
  };
  const onClick = (e: MouseEvent) => {
    if (!swallow) return;
    swallow = false;
    e.stopPropagation();
    e.preventDefault();
  };

  function start() {
    if (!P) return;
    const c = cls();
    const r = P.card.getBoundingClientRect();
    Object.assign(P, { started: true, ox: P.x0 - r.left, oy: P.y0 - r.top });
    const ph = document.createElement('div');
    ph.className = c.placeholder;
    ph.setAttribute('aria-hidden', 'true');
    ph.style.height = `${r.height}px`;
    P.ph = ph;
    const layer = document.createElement('div');
    layer.className = c.layer;
    Object.entries(o.layerStyle?.() ?? {}).forEach(([k, v]) => layer.style.setProperty(k, v));
    document.body.append(layer);
    const copy = P.card.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    copy.removeAttribute('data-tb-card');
    copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    copy.setAttribute('aria-hidden', 'true');
    copy.style.width = `${r.width}px`;
    const g = copy;
    g.classList.add(c.ghost);
    if (o.isCompact()) {
      g.classList.add(c.small);
      g.style.transformOrigin = `${P.x0 - r.left}px ${P.y0 - r.top}px`;
    }
    layer.append(g);
    P.layer = layer;
    P.g = g;
    P.card.after(ph);
    P.card.classList.add(c.source);
    document.body.classList.add(c.dragging);
    place();
    o.onStart(P.id);
    const tick = () => {
      if (!P?.started) return;
      const edge = 70;
      const H = innerHeight;
      let dy = 0;
      if (P.y < edge) dy = -Math.ceil((edge - P.y) / 5);
      else if (P.y > H - edge) dy = Math.ceil((P.y - (H - edge)) / 5);
      if (dy) {
        scrollBy(0, dy);
        hitTest();
      }
      place();
      P.raf = requestAnimationFrame(tick);
    };
    P.raf = requestAnimationFrame(tick);
  }
  function place() {
    if (!P?.g) return;
    P.g.style.transform = `translate(${P.x - P.ox}px, ${P.y - P.oy}px)`;
  }
  function target(column: string | null) {
    if (!P || P.target === column) return;
    P.target = column;
    o.onTarget?.(column);
  }
  function hitTest() {
    if (!P?.ph) return;
    const c = cls();
    const hit = document.elementFromPoint(P.x, P.y);
    root.querySelectorAll(`.${c.hot}`).forEach((n) => n.classList.remove(c.hot));
    const tab = hit?.closest<HTMLElement>('[data-tb-colsel], [data-tb-drop]');
    if (tab && root.contains(tab)) {
      tab.classList.add(c.hot);
      P.tab = tab.dataset.tbColsel || tab.dataset.tbDrop || null;
      root.querySelectorAll(`.${c.over}`).forEach((n) => n.classList.remove(c.over));
      target(P.tab);
      return;
    }
    P.tab = null;
    const colEl = hit?.closest<HTMLElement>('[data-tb-col]');
    if (!colEl || !root.contains(colEl)) return;
    const list = colEl.querySelector<HTMLElement>('[data-tb-list]');
    if (!list || !list.offsetParent) return;
    root.querySelectorAll(`.${c.over}`).forEach((n) => n !== colEl && n.classList.remove(c.over));
    colEl.classList.add(c.over);
    target(colEl.dataset.tbCol ?? null);
    const cards = Array.from(list.querySelectorAll<HTMLElement>(':scope > [data-tb-card]')).filter((x) => !x.classList.contains(c.source));
    let before: HTMLElement | null = null;
    for (const card of cards) {
      const rr = card.getBoundingClientRect();
      if (P.y < rr.top + rr.height / 2) {
        before = card;
        break;
      }
    }
    const same = before
      ? P.ph.parentNode === list && P.ph.nextElementSibling === before
      : P.ph.parentNode === list && !P.ph.nextElementSibling;
    if (same) return;
    const lists = new Set([list, P.ph.parentNode as HTMLElement | null].filter(Boolean) as HTMLElement[]);
    const bef: Record<string, DOMRect> = {};
    lists.forEach((l) =>
      l.querySelectorAll<HTMLElement>(':scope > [data-tb-card]').forEach((x) => {
        bef[x.dataset.tbCard!] = x.getBoundingClientRect();
      }),
    );
    if (before) list.insertBefore(P.ph, before);
    else list.append(P.ph);
    if (!prefersReducedMotion())
      lists.forEach((l) =>
        l.querySelectorAll<HTMLElement>(':scope > [data-tb-card]').forEach((x) => {
          const a = bef[x.dataset.tbCard!];
          if (!a || x.classList.contains(c.source)) return;
          const dy = a.top - x.getBoundingClientRect().top;
          if (Math.abs(dy) > 1) animate(x, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], tm(x, 'base'));
        }),
      );
  }
  function cleanup() {
    if (!P) return;
    const c = cls();
    if (P.raf) cancelAnimationFrame(P.raf);
    if (P.target) o.onTarget?.(null);
    P.layer?.remove();
    P.ph?.remove();
    P.card.classList.remove(c.source);
    document.body.classList.remove(c.dragging);
    root.querySelectorAll(`.${c.hot}`).forEach((n) => n.classList.remove(c.hot));
    root.querySelectorAll(`.${c.over}`).forEach((n) => n.classList.remove(c.over));
    swallow = true;
    setTimeout(() => {
      swallow = false;
    }, 0);
  }
  function end() {
    if (!P?.ph) return;
    const c = cls();
    const id = P.id;
    let col: string | null = null;
    let nb = { next: null as string | null, prev: null as string | null };
    if (P.tab) col = P.tab;
    else if (P.ph.parentNode) {
      col = (P.ph.parentNode as HTMLElement).dataset.tbList ?? null;
      const ok = (n: Element | null) => n && (n as HTMLElement).dataset.tbCard && !n.classList.contains(c.source);
      let n = P.ph.nextElementSibling;
      while (n && !ok(n)) n = n.nextElementSibling;
      let p = P.ph.previousElementSibling;
      while (p && !ok(p)) p = p.previousElementSibling;
      nb = { next: n ? (n as HTMLElement).dataset.tbCard! : null, prev: p ? (p as HTMLElement).dataset.tbCard! : null };
    }
    const gr = P.g!.getBoundingClientRect();
    const viaSwitch = !!P.tab;
    cleanup();
    if (!col) o.onCancel(id);
    else o.onDrop(id, col, nb, viaSwitch, gr);
  }
  function cancel() {
    if (!P?.started) return;
    const id = P.id;
    cleanup();
    P = null;
    o.onCancel(id);
  }

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('click', onClick, true);
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancelEvt);
  window.addEventListener('keydown', onKey, true);
  return {
    active: () => !!P?.started,
    cancel,
    destroy() {
      if (P?.started) cleanup();
      P = null;
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('click', onClick, true);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancelEvt);
      window.removeEventListener('keydown', onKey, true);
    },
    update(next) {
      o = next;
    },
  };
}
