/**
 * DOM side of the navbar blocks, shared by React and Vue: the sliding highlight,
 * the disclosure-navigation key model (APG), the collapse levels and the
 * geometry of the shared panel. Nothing here knows a framework; the blocks hand
 * in the elements and read their state back through callbacks.
 */

const isVisible = (el: Element | null | undefined): el is HTMLElement =>
  !!el && (el as HTMLElement).offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';

/** The scale a transformed ancestor puts on `el` (1 when none): rect deltas divide by it to become CSS pixels. */
function scaleOf(el: HTMLElement): number {
  const w = el.offsetWidth;
  return w ? el.getBoundingClientRect().width / w || 1 : 1;
}

/** An element's box in CSS pixels, undoing any scale a transformed ancestor puts on it. */
export function cssRect(el: HTMLElement): { left: number; right: number; top: number; bottom: number; width: number; height: number } {
  const r = el.getBoundingClientRect();
  const k = scaleOf(el);
  return { left: r.left / k, right: r.right / k, top: r.top / k, bottom: r.bottom / k, width: r.width / k, height: r.height / k };
}

/* ── glider: one highlight that slides to what you point at ───────── */

/** Moves `g` (an absolutely positioned span inside `host`) over `t`. */
export function placeGlide(g: HTMLElement, t: HTMLElement, host: HTMLElement, onClass: string, snap = false): void {
  const k = scaleOf(host);
  const a = host.getBoundingClientRect();
  const b = t.getBoundingClientRect();
  const x = (b.left - a.left) / k - host.clientLeft;
  const y = (b.top - a.top) / k - host.clientTop;
  const jump = snap || !g.classList.contains(onClass);
  if (jump) g.style.transition = 'none';
  g.style.width = `${b.width / k}px`;
  g.style.height = `${b.height / k}px`;
  g.style.transform = `translate(${x}px, ${y}px)`;
  if (jump) {
    void g.offsetWidth;
    g.style.transition = '';
  }
  g.classList.add(onClass);
}

export interface GlideOptions {
  /** The class that shows the highlight. */
  onClass: string;
  /** A selector for the element the highlight rests on when nothing is pointed at. */
  home?: string | undefined;
}
export interface Glide {
  rest(): void;
  to(t: HTMLElement): void;
  hide(): void;
  destroy(): void;
}

/**
 * A highlight `g` that follows the pointer and the keyboard focus over the `sel` items of `host`.
 * When the host is resized it snaps to where its item now sits, or, while hidden, drops its old
 * geometry so a box left over from a wider layout never widens the host's scroll area.
 */
export function attachGlide(host: HTMLElement, g: HTMLElement, sel: string, o: GlideOptions): Glide {
  const on = o.onClass;
  let at: HTMLElement | null = null;
  const place = (t: HTMLElement, snap = false) => {
    at = t;
    placeGlide(g, t, host, on, snap);
  };
  const hide = () => {
    at = null;
    g.classList.remove(on);
  };
  const rest = () => {
    const h = o.home ? host.querySelector<HTMLElement>(o.home) : null;
    if (h && isVisible(h)) place(h);
    else hide();
  };
  const target = (e: Event) => {
    const t = (e.target as Element | null)?.closest?.<HTMLElement>(sel) ?? null;
    return t && host.contains(t) && isVisible(t) ? t : null;
  };
  const over = (e: Event) => {
    const t = target(e);
    if (t) place(t);
  };
  const move = (e: Event) => {
    if (g.classList.contains(on)) return;
    over(e);
  };
  const focusin = (e: FocusEvent) => {
    const t = target(e);
    if (t && t.matches(':focus-visible')) place(t);
  };
  const focusout = (e: FocusEvent) => {
    if (!host.contains(e.relatedTarget as Node | null)) rest();
  };
  const resized = () => {
    if (at && g.classList.contains(on) && host.contains(at) && isVisible(at)) return place(at, true);
    hide();
    g.style.removeProperty('transform');
    g.style.removeProperty('width');
    g.style.removeProperty('height');
  };
  host.addEventListener('pointerover', over);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', rest);
  host.addEventListener('focusin', focusin);
  host.addEventListener('focusout', focusout);
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resized);
  ro?.observe(host);
  return {
    rest,
    to: (t) => place(t),
    hide,
    destroy: () => {
      host.removeEventListener('pointerover', over);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', rest);
      host.removeEventListener('focusin', focusin);
      host.removeEventListener('focusout', focusout);
      ro?.disconnect();
    },
  };
}

/* ── arrow keys inside a panel move to the nearest control in that direction ── */

function spatialNext(items: HTMLElement[], cur: Element | null, key: string): HTMLElement | null {
  if (!cur || !items.includes(cur as HTMLElement)) return items[0] ?? null;
  const r = cur.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const vertical = key === 'ArrowDown' || key === 'ArrowUp';
  let best: HTMLElement | null = null;
  let bd = Infinity;
  for (const it of items) {
    if (it === cur) continue;
    const q = it.getBoundingClientRect();
    const dx = q.left + q.width / 2 - cx;
    const dy = q.top + q.height / 2 - cy;
    const ok = key === 'ArrowDown' ? dy > 6 : key === 'ArrowUp' ? dy < -6 : key === 'ArrowRight' ? dx > 6 : dx < -6;
    if (!ok) continue;
    const s = vertical ? Math.abs(dy) + Math.abs(dx) * 2.2 : Math.abs(dx) + Math.abs(dy) * 2.2;
    if (s < bd) {
      bd = s;
      best = it;
    }
  }
  return best;
}

/* ── disclosure navigation (APG): click, hover intent, keys ────────── */

export interface DisclosureOptions {
  /** Holds the top-level items: `[data-top]` (links and menu buttons), menu buttons carry `[data-menu]`. */
  nav: HTMLElement;
  /** The whole block: pointer and keyboard events are read here. */
  root: HTMLElement;
  /** The open panel, if any. */
  panel: () => HTMLElement | null;
  /** Elements that count as "inside": the bar and the panel. */
  region: () => (HTMLElement | null)[];
  /** The menu changed: `key` is null when closed; `dir` is the side the new menu lies on. */
  onChange: (key: string | null, trigger: HTMLElement | null, dir: number) => void;
  /** A plain link was activated. */
  onLink?: ((link: HTMLElement) => void) | undefined;
}
export interface Disclosure {
  open(key: string, focusFirst?: boolean): void;
  close(restoreFocus?: boolean): void;
  readonly current: string | null;
  destroy(): void;
}

export function attachDisclosure(o: DisclosureOptions): Disclosure {
  let cur: string | null = null;
  let tO: ReturnType<typeof setTimeout> | undefined;
  let tC: ReturnType<typeof setTimeout> | undefined;
  let hoverAt = 0;
  const tops = () => [...o.nav.querySelectorAll<HTMLElement>('[data-top]')].filter(isVisible);
  const trig = (k: string) => o.nav.querySelector<HTMLElement>(`[data-menu="${k}"]`);
  const inRegion = (n: EventTarget | null) => !!n && o.region().some((r) => r?.contains(n as Node));
  const livePane = (): HTMLElement | null => {
    const p = o.panel();
    return p ? (p.querySelector<HTMLElement>('[data-pane]:not([data-leaving])') ?? p) : null;
  };
  const panelItems = () => {
    const p = livePane();
    return p ? [...p.querySelectorAll<HTMLElement>('[data-pl]')].filter(isVisible) : [];
  };

  function open(k: string, focusFirst = false) {
    clearTimeout(tC);
    clearTimeout(tO);
    const prev = cur;
    if (prev === k) {
      if (focusFirst) panelItems()[0]?.focus();
      return;
    }
    const t = trig(k);
    if (!t) return;
    const list = tops();
    const dir = prev ? Math.sign(list.indexOf(t) - list.indexOf(trig(prev) as HTMLElement)) : 0;
    cur = k;
    o.onChange(k, t, dir);
    if (focusFirst) requestAnimationFrame(() => panelItems()[0]?.focus());
  }
  function close(restore = false) {
    clearTimeout(tO);
    clearTimeout(tC);
    if (!cur) return;
    const t = trig(cur);
    cur = null;
    o.onChange(null, t, 0);
    if (restore) t?.focus();
  }

  const onNavClick = (e: Event) => {
    const el = e.target as Element;
    const t = el.closest<HTMLElement>('[data-menu]');
    if (!t) {
      const l = el.closest<HTMLElement>('[data-top]');
      if (l) {
        close(false);
        o.onLink?.(l);
      }
      return;
    }
    const k = t.dataset.menu!;
    if (cur === k) {
      if (Date.now() - hoverAt > 450) close(false);
    } else open(k, false);
  };
  const onNavOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const t = (e.target as Element).closest<HTMLElement>('[data-top]');
    if (!t) return;
    clearTimeout(tC);
    clearTimeout(tO);
    const k = t.dataset.menu;
    if (k) {
      if (cur) {
        if (cur !== k) hoverAt = Date.now();
        open(k);
      } else {
        tO = setTimeout(() => {
          hoverAt = Date.now();
          open(k);
        }, 120);
      }
    } else if (cur) tC = setTimeout(() => close(false), 180);
  };
  const onNavLeave = () => clearTimeout(tO);
  const onRootOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !cur) return;
    clearTimeout(tC);
    if (!inRegion(e.target)) tC = setTimeout(() => close(false), 260);
  };
  const onRootLeave = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && cur) {
      clearTimeout(tC);
      tC = setTimeout(() => close(false), 260);
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const target = e.target as Element;
    const t = target.closest<HTMLElement>('[data-top]');
    if (t && o.nav.contains(t)) {
      const list = tops();
      const i = list.indexOf(t);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        const n = e.key === 'Home' ? list[0]! : e.key === 'End' ? list[list.length - 1]! : list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length]!;
        n.focus();
        if (cur) {
          if (n.dataset.menu) open(n.dataset.menu);
          else close(false);
        }
      } else if (e.key === 'ArrowDown' && t.dataset.menu) {
        e.preventDefault();
        open(t.dataset.menu, true);
      } else if (e.key === 'Escape' && cur) {
        e.preventDefault();
        close(true);
      } else if (e.key === 'Tab' && !e.shiftKey && cur && t.dataset.menu === cur) {
        const f = panelItems()[0];
        if (f) {
          e.preventDefault();
          f.focus();
        }
      }
      return;
    }
    const p = o.panel();
    if (cur && p && p.contains(target)) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const list = tops();
        const t0 = trig(cur)!;
        const ti = list.indexOf(t0);
        close(false);
        (e.shiftKey ? t0 : (list[ti + 1] ?? t0)).focus();
        return;
      }
      if (/^Arrow/.test(e.key)) {
        if (target.matches('input') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
        e.preventDefault();
        const pane = livePane();
        const items = pane ? [...pane.querySelectorAll<HTMLElement>('button, input')].filter((x) => isVisible(x) && !x.closest('[hidden]')) : [];
        spatialNext(items, document.activeElement, e.key)?.focus();
      } else if ((e.key === 'Home' || e.key === 'End') && !target.matches('input')) {
        e.preventDefault();
        const items = panelItems();
        (e.key === 'Home' ? items[0] : items[items.length - 1])?.focus();
      }
    }
  };
  const onDocDown = (e: PointerEvent) => {
    if (cur && !inRegion(e.target)) close(false);
  };
  const onDocFocus = (e: FocusEvent) => {
    if (cur && !inRegion(e.target)) close(false);
  };

  o.nav.addEventListener('click', onNavClick);
  o.nav.addEventListener('pointerover', onNavOver);
  o.nav.addEventListener('pointerleave', onNavLeave);
  o.root.addEventListener('pointerover', onRootOver);
  o.root.addEventListener('pointerleave', onRootLeave);
  o.root.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', onDocDown);
  document.addEventListener('focusin', onDocFocus);
  return {
    open,
    close,
    get current() {
      return cur;
    },
    destroy: () => {
      clearTimeout(tO);
      clearTimeout(tC);
      o.nav.removeEventListener('click', onNavClick);
      o.nav.removeEventListener('pointerover', onNavOver);
      o.nav.removeEventListener('pointerleave', onNavLeave);
      o.root.removeEventListener('pointerover', onRootOver);
      o.root.removeEventListener('pointerleave', onRootLeave);
      o.root.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDocDown);
      document.removeEventListener('focusin', onDocFocus);
    },
  };
}

/* ── collapse levels: try the full bar, then each fold, never a sideways scroll ── */

export interface FitState {
  /** The level that fits ('' is the full bar). */
  level: string;
  width: number;
  /** Narrower than 480px: the bar drops everything but its icons. */
  phone: boolean;
  /** Narrow enough that menus open as bottom sheets (560px). */
  sheet: boolean;
}
export interface Fit {
  run(): void;
  destroy(): void;
}

/** A child reaches into the padding at the bar's end: `scrollWidth` does not count that as overflow yet. */
function spills(bar: HTMLElement): boolean {
  const b = bar.getBoundingClientRect();
  if (!b.width) return false;
  const k = b.width / (bar.offsetWidth || b.width);
  const cs = getComputedStyle(bar);
  const rtl = cs.direction === 'rtl';
  const inset = ((parseFloat(rtl ? cs.borderLeftWidth : cs.borderRightWidth) || 0) + (parseFloat(rtl ? cs.paddingLeft : cs.paddingRight) || 0)) * k - 1;
  for (const el of Array.from(bar.children) as HTMLElement[]) {
    if (!el.offsetWidth || getComputedStyle(el).position === 'absolute') continue;
    const r = el.getBoundingClientRect();
    if (rtl ? r.left < b.left + inset : r.right > b.right - inset) return true;
  }
  return false;
}

/**
 * Sets `data-fit` on `root` to the first of `levels` at which the bar's content
 * fits (the CSS reads it), and `data-phone` under 480px. Re-runs on resize and
 * when fonts load.
 */
export function attachFit(root: HTMLElement, bar: HTMLElement, levels: string[], onChange?: (s: FitState) => void): Fit {
  let lastW = -1;
  let last: string | null = null;
  let lastPhone = false;
  let raf = 0;
  const run = (force = true) => {
    const w = root.clientWidth;
    if (!force && w === lastW) return;
    lastW = w;
    let pick = levels[levels.length - 1]!;
    for (const L of levels) {
      root.dataset.fit = L;
      if (bar.scrollWidth <= bar.clientWidth + 1 && !spills(bar)) {
        pick = L;
        break;
      }
    }
    root.dataset.fit = pick;
    const phone = w < 480;
    root.dataset.phone = phone ? 'true' : 'false';
    if (pick !== last || phone !== lastPhone) {
      last = pick;
      lastPhone = phone;
      onChange?.({ level: pick, width: w, phone, sheet: w <= 560 });
    }
  };
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => run(false));
  });
  ro.observe(root);
  run(true);
  void document.fonts?.ready.then(() => run(true));
  return {
    run: () => run(true),
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}

/* ── geometry of the shared panel ────────────────────────────────── */

export interface PanelGeometry {
  top: number;
  left: number;
  width: number;
  /** The caret's left edge inside the panel. */
  caret: number;
}
/** Where the panel opens: under the bar, as wide as asked but inside the bar, centred on the trigger. */
export function panelGeometry(root: HTMLElement, bar: HTMLElement, trigger: HTMLElement, wanted: number): PanelGeometry {
  const k = scaleOf(root);
  const hr = root.getBoundingClientRect();
  const br = bar.getBoundingClientRect();
  const tr = trigger.getBoundingClientRect();
  const bl = (br.left - hr.left) / k;
  const bw = br.width / k;
  const width = Math.min(wanted, bw);
  const cx = (tr.left - hr.left + tr.width / 2) / k;
  const left = Math.max(bl, Math.min(cx - width / 2, bl + bw - width));
  const caret = Math.max(18, Math.min(cx - left - 5.5, width - 30));
  return { top: (br.bottom - hr.top) / k + 8, left, width, caret };
}

/** Where a popover (account, notifications) opens: right-aligned under its trigger, inside the root. */
export function popoverPosition(root: HTMLElement, bar: HTMLElement | null, trigger: HTMLElement, width: number): { left: number; top: number; origin: number } {
  const k = scaleOf(root);
  const hr = root.getBoundingClientRect();
  const tr = trigger.getBoundingClientRect();
  let left = (tr.right - hr.left) / k - width;
  left = Math.max(0, Math.min(left, hr.width / k - width));
  const bb = bar ? Math.max(bar.getBoundingClientRect().bottom, tr.bottom) : tr.bottom;
  return { left, top: (bb - hr.top) / k + 8, origin: (tr.left - hr.left + tr.width / 2) / k - left };
}

export interface ComboPlacement {
  /** The smallest width of the list. */
  min: number;
  /** The widest. */
  max?: number | undefined;
  /** Open from the anchor's left edge or right edge. */
  align: 'start' | 'end';
  /** Hang from the bar's bottom edge or the anchor's. */
  from: 'bar' | 'anchor';
}
/** Where a search list opens under its field. */
export function comboPosition(root: HTMLElement, bar: HTMLElement | null, anchor: HTMLElement, p: ComboPlacement): { left: number; top: number; width: number } {
  const k = scaleOf(root);
  const hr = root.getBoundingClientRect();
  const r = anchor.getBoundingClientRect();
  let width = Math.max(p.min, r.width / k);
  if (p.max != null) width = Math.min(width, p.max);
  width = Math.min(width, hr.width / k);
  const edge = p.align === 'start' ? (r.left - hr.left) / k : (r.right - hr.left) / k - width;
  const left = Math.max(0, Math.min(edge, hr.width / k - width));
  const base = p.from === 'bar' && bar ? bar.getBoundingClientRect().bottom : r.bottom;
  return { left, top: (base - hr.top) / k + 10, width };
}
