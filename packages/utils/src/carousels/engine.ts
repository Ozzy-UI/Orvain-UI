/**
 * The carousel blocks' framework-free engine. It owns state and maths, never
 * markup: given a viewport and a track whose children are the slides, it
 * measures them, moves the track with a transform, handles pointer drags and
 * reports what is in view. Slides that are not wholly in view are made inert
 * and aria-hidden so they leave the tab order and the reading order.
 */

export type CarouselAxis = 'x' | 'y';

export interface CarouselChange {
  /** The first slide of the current step. */
  index: number;
  /** The last index a step can land on (the track stops when its end is in view). */
  maxIndex: number;
  /** Which slides are wholly in view. */
  visible: boolean[];
  /** First and last slide in view (-1 when none is measurable yet). */
  first: number;
  last: number;
  count: number;
  /** False for moves the person did not ask for (first paint, resize). */
  announce: boolean;
}

export interface CarouselEngineOptions {
  view: HTMLElement;
  track: HTMLElement;
  axis?: CarouselAxis;
  /** Past the last step goes back to the first, and the reverse. */
  wrap?: boolean;
  /** Drag with touch as well as mouse and pen (a vertical column leaves touch to the page's scroll). */
  touch?: boolean;
  /** Turn dragging off. */
  drag?: boolean;
  /** True when the system asks for less motion: moves are then instant. */
  reducedMotion?: () => boolean;
  /** Every time the track moves: its offset, the furthest it can go, and whether it is animating. */
  onMove?: (position: number, maxPosition: number, animated: boolean) => void;
  onChange?: (change: CarouselChange) => void;
  /** A drag began or ended. */
  onDrag?: (dragging: boolean) => void;
}

const defaultReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class CarouselEngine {
  private o: CarouselEngineOptions;
  private x: boolean;
  private i = 0;
  private cur = 0;
  private base = 0;
  private ro?: ResizeObserver;
  private offDrag?: () => void;

  constructor(options: CarouselEngineOptions) {
    this.o = options;
    this.x = options.axis !== 'y';
    if (options.drag !== false) this.offDrag = this.bindDrag();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.go(this.i, { animate: false, announce: false }));
      this.ro.observe(options.view);
    }
  }

  private get slides(): HTMLElement[] {
    return [...this.o.track.children] as HTMLElement[];
  }
  private size() {
    return this.x ? this.o.view.clientWidth : this.o.view.clientHeight;
  }
  private off(el: HTMLElement) {
    return this.x ? el.offsetLeft : el.offsetTop;
  }
  private len(el: HTMLElement) {
    return this.x ? el.offsetWidth : el.offsetHeight;
  }
  private reduced() {
    return (this.o.reducedMotion ?? defaultReduced)();
  }

  get index() {
    return this.i;
  }
  get position() {
    return this.cur;
  }
  get count() {
    return this.slides.length;
  }
  /** The furthest the track can move, so the last slide ends at the viewport's edge. */
  get maxPosition() {
    const s = this.slides;
    if (!s.length) return 0;
    const last = s[s.length - 1]!;
    return Math.max(0, this.off(last) + this.len(last) - this.size());
  }
  /** The last index a step can land on. */
  get maxIndex() {
    const m = this.maxPosition;
    const s = this.slides;
    for (let j = 0; j < s.length; j++) if (this.off(s[j]!) >= m - 1) return j;
    return Math.max(0, s.length - 1);
  }
  /** How many slides are wholly in view now. */
  get visibleCount() {
    return this.visibleNow().filter(Boolean).length;
  }

  private positionOf(j: number) {
    const s = this.slides[j];
    return s ? Math.min(this.off(s), this.maxPosition) : 0;
  }

  private visibleNow(): boolean[] {
    const size = this.size();
    return this.slides.map((el) => {
      const a = this.off(el) - this.cur;
      const b = a + this.len(el);
      return a >= -2 && b <= size + 2;
    });
  }

  private set(p: number, animate: boolean) {
    this.cur = p;
    this.o.track.style.transition = animate && !this.reduced() ? '' : 'none';
    this.o.track.style.transform = this.x ? `translate3d(${-p}px,0,0)` : `translate3d(0,${-p}px,0)`;
    this.o.onMove?.(this.cur, this.maxPosition, animate);
  }

  /** Move to a slide. Past the end wraps when `wrap` is on; otherwise it stops. */
  go(target: number, opts: { animate?: boolean; announce?: boolean; wrap?: boolean } = {}) {
    const { animate = true, announce = true, wrap = this.o.wrap } = opts;
    const m = this.maxIndex;
    let j = target;
    if (wrap) {
      if (j > m) j = 0;
      else if (j < 0) j = m;
    }
    j = Math.max(0, Math.min(m, j));
    this.i = j;
    this.set(this.positionOf(j), animate);
    const visible = this.visibleNow();
    this.slides.forEach((el, k) => {
      const hide = !visible[k];
      (el as HTMLElement & { inert: boolean }).inert = hide;
      if (hide) el.setAttribute('aria-hidden', 'true');
      else el.removeAttribute('aria-hidden');
    });
    this.o.onChange?.({ index: j, maxIndex: m, visible, first: visible.indexOf(true), last: visible.lastIndexOf(true), count: this.slides.length, announce });
  }

  /** Put the track at an exact offset without snapping (a scrub bar being dragged). */
  setPosition(p: number) {
    this.set(Math.max(0, Math.min(this.maxPosition, p)), false);
  }

  /** The step whose position is closest to an offset. */
  nearest(p: number) {
    let best = 0;
    let bd = Infinity;
    for (let j = 0; j <= this.maxIndex; j++) {
      const d = Math.abs(this.positionOf(j) - p);
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    return best;
  }

  destroy() {
    this.ro?.disconnect();
    this.offDrag?.();
  }

  private bindDrag() {
    const { view } = this.o;
    const x = this.x;
    let id: number | null = null;
    let start = 0;
    let across = 0;
    let last = 0;
    let lastT = 0;
    let v = 0;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (!this.o.touch && e.pointerType === 'touch' && !x) return;
      if ((e.target as Element).closest('[data-nodrag]')) return;
      id = e.pointerId;
      start = x ? e.clientX : e.clientY;
      across = x ? e.clientY : e.clientX;
      last = start;
      lastT = e.timeStamp;
      v = 0;
      moved = false;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const c = x ? e.clientX : e.clientY;
      const d = c - start;
      if (!moved) {
        if (Math.abs(d) < 6) return;
        if (Math.abs((x ? e.clientY : e.clientX) - across) > Math.abs(d)) {
          id = null;
          return;
        }
        moved = true;
        try {
          view.setPointerCapture(e.pointerId);
        } catch {
          /* the pointer is already gone */
        }
        this.base = this.cur;
        this.o.track.style.transition = 'none';
        view.setAttribute('data-dragging', '');
        this.o.onDrag?.(true);
      }
      const dt = e.timeStamp - lastT;
      if (dt > 0) v = (c - last) / dt;
      last = c;
      lastT = e.timeStamp;
      let p = this.base - d;
      const m = this.maxPosition;
      if (p < 0) p = p / 3;
      if (p > m) p = m + (p - m) / 3;
      this.set(p, false);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      if (!moved) return;
      view.removeAttribute('data-dragging');
      const d = (x ? e.clientX : e.clientY) - start;
      const proj = this.base - d - v * 140;
      let j = this.nearest(proj);
      if (j === this.i && Math.abs(d) > 30) j = this.i + (d < 0 ? 1 : -1);
      this.go(j, { wrap: false });
      this.o.onDrag?.(false);
      const kill = (ev: Event) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      view.addEventListener('click', kill, { capture: true, once: true });
      setTimeout(() => view.removeEventListener('click', kill, { capture: true }), 50);
    };
    view.addEventListener('pointerdown', down);
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', up);
    return () => {
      view.removeEventListener('pointerdown', down);
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', up);
      view.removeEventListener('pointercancel', up);
    };
  }
}

/** The step an arrow, Home or End key asks for (null for any other key). */
export function carouselKeyTarget(key: string, axis: CarouselAxis, index: number, maxIndex: number): number | null {
  const prev = axis === 'x' ? 'ArrowLeft' : 'ArrowUp';
  const next = axis === 'x' ? 'ArrowRight' : 'ArrowDown';
  if (key === prev) return index - 1;
  if (key === next) return index + 1;
  if (key === 'Home') return 0;
  if (key === 'End') return maxIndex;
  return null;
}

/** "3 of 6", or "1–3 of 6" when more than one slide is in view (first and last are zero-based). */
export function carouselRange(first: number, last: number, count: number, dash = '–'): string {
  return first === last ? `${first + 1} of ${count}` : `${first + 1}${dash}${last + 1} of ${count}`;
}

/** The share of a scrub bar the thumb covers and where it sits, as pixels of a bar `barSize` long. */
export function scrubThumb(position: number, maxPosition: number, viewSize: number, barSize: number, minThumb = 36): { size: number; offset: number } {
  const full = maxPosition + viewSize;
  const size = Math.max(minThumb, full ? (barSize * viewSize) / full : barSize);
  return { size, offset: maxPosition ? (position / maxPosition) * (barSize - size) : 0 };
}

/** The track position a pointer at `x` (px along the bar) asks for, holding the thumb by `grab` px. */
export function scrubPosition(x: number, grab: number, thumbSize: number, barSize: number, maxPosition: number): number {
  const travel = barSize - thumbSize;
  const at = Math.max(0, Math.min(travel, x - grab));
  return travel > 0 ? (at / travel) * maxPosition : 0;
}

/** A clock for auto-rotation: add the time since the last frame; `advance` is true once the slide's time is up. */
export function tickRotation(elapsed: number, dt: number, duration: number): { elapsed: number; advance: boolean } {
  const next = elapsed + dt;
  return next >= duration ? { elapsed: 0, advance: true } : { elapsed: next, advance: false };
}

/** A price as whole currency units ("$650"). */
export function formatStayPrice(amount: number, currency = 'USD', locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}
