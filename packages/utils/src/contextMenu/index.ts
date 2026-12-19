import { menuIsTypeaheadKey, menuTypeahead, menuTypeaheadMatch, type MenuTypeahead } from '../menu';

/* ── Context menus: placement and the APG menu keyboard ──────────────────────
   Framework-free helpers for the context menu blocks. A menu opens at the
   pointer (right-click, long-press) or below the focused element (Shift F10,
   the Menu key) and flips left or up where it would cross the edge of its
   stage; a flyout opens to the right, to the left when there is no room, or
   drills in over the menu on a narrow stage. The keyboard is the WAI-ARIA menu
   pattern: arrows, Home and End, type-ahead, Escape, and items that share a
   row (`data-r`) are walked with the left and right arrows. Nothing here
   builds markup. */

export interface CtxSize {
  width: number;
  height: number;
}

export interface CtxPoint {
  x: number;
  y: number;
}

export interface CtxPlacement {
  x: number;
  y: number;
  /** The card flipped to the left of the point. */
  flipX: boolean;
  /** The card flipped above the point. */
  flipY: boolean;
}

const MARGIN = 8;

/** The one gap between a context menu (card, tray or flyout) and what opened it. */
export const CTX_MENU_GAP = MARGIN;

/**
 * The gap under `anchor` for a tray that hangs from its start edge: the menu
 * gap, or enough to clear `below` (a reaction badge hanging off the anchor's
 * bottom edge) when the tray would run into it.
 */
export function ctxGapBelow(anchor: Element, tray: HTMLElement, below?: Element | null, gap = CTX_MENU_GAP): number {
  if (!below) return gap;
  const a = anchor.getBoundingClientRect();
  const b = below.getBoundingClientRect();
  const start = a.left;
  const end = a.left + tray.offsetWidth;
  const clash = b.left < end + gap && b.right > start - gap;
  return clash ? Math.max(gap, Math.round(b.bottom - a.bottom) + gap) : gap;
}

/** How much a stage is scaled on screen (a block shown smaller than its own width): measured pixels divided by this are layout pixels. */
export function ctxScale(el: HTMLElement): number {
  const w = el.offsetWidth;
  return w > 0 ? el.getBoundingClientRect().width / w : 1;
}

/** Opens a card with its corner on `pt`, flipping left and up near the edges of `area`, and keeping it inside. */
export function ctxPlacePoint(pt: CtxPoint, card: CtxSize, area: CtxSize, margin = MARGIN): CtxPlacement {
  let { x, y } = pt;
  let flipX = false;
  let flipY = false;
  if (x + card.width > area.width - margin && x - card.width >= margin) {
    x -= card.width;
    flipX = true;
  }
  if (y + card.height > area.height - margin && y - card.height >= margin) {
    y -= card.height;
    flipY = true;
  }
  x = Math.max(margin, Math.min(x, area.width - card.width - margin));
  if (y + card.height > area.height - margin) y = Math.max(margin, area.height - card.height - margin);
  return { x, y, flipX, flipY };
}

export interface CtxBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface CtxBeside extends CtxPlacement {
  mode: 'flyout' | 'drill';
}

/** A flyout beside a row: to the right of the menu, to its left when there is no room, over the menu (drill-in) when neither fits. */
export function ctxPlaceFlyout(row: CtxBox, menu: CtxBox, flyout: CtxSize, area: CtxSize, gap = MARGIN): CtxBeside {
  let x = menu.right + gap;
  let y = row.top - 7;
  let mode: 'flyout' | 'drill' = 'flyout';
  let flipX = false;
  if (x + flyout.width > area.width - MARGIN) {
    x = menu.left - gap - flyout.width;
    flipX = true;
    if (x < MARGIN) {
      mode = 'drill';
      x = menu.left;
      y = menu.top;
      flipX = false;
    }
  }
  x = Math.max(MARGIN, Math.min(x, area.width - flyout.width - MARGIN));
  y = Math.max(MARGIN, y);
  return { x, y, flipX, flipY: false, mode };
}

/** Below an element (aligned to its start or its end), or above it when there is no room below. */
export function ctxPlaceBelow(anchor: CtxBox, card: CtxSize, area: CtxSize, align: 'start' | 'end' = 'start', gap = MARGIN): CtxPlacement {
  let x = align === 'end' ? anchor.right - card.width : anchor.left;
  let y = anchor.bottom + gap;
  let flipY = false;
  if (y + card.height > area.height - MARGIN && anchor.top - gap - card.height >= MARGIN) {
    y = anchor.top - gap - card.height;
    flipY = true;
  }
  x = Math.max(MARGIN, Math.min(x, area.width - card.width - MARGIN));
  y = Math.max(MARGIN, y);
  return { x, y, flipX: false, flipY };
}

/** Beside an element: to its right with a gap, or below it when there is no room to the right. */
export function ctxPlaceRight(anchor: CtxBox, card: CtxSize, area: CtxSize, gap = CTX_MENU_GAP): CtxPlacement {
  const x = anchor.right + gap;
  if (x + card.width <= area.width - MARGIN) return { x, y: Math.max(MARGIN, anchor.top), flipX: false, flipY: false };
  return ctxPlaceBelow(anchor, card, area, 'start', MARGIN);
}

const ITEMS = '[role^="menuitem"]';

/** The items of one menu (not of a flyout inside it), in order. */
export function ctxItems(menu: Element | null | undefined): HTMLElement[] {
  if (!menu) return [];
  return [...menu.querySelectorAll<HTMLElement>(ITEMS)].filter((el) => el.closest('[role="menu"]') === menu && !el.closest('[hidden]') && !el.closest('[inert]') && !(el as HTMLButtonElement).disabled && el.getAttribute('aria-disabled') !== 'true');
}

export interface CtxKeyOptions {
  /** Right arrow on an item that is not part of a row: open its flyout. Return false to leave the key alone. */
  onRight?: (item: HTMLElement) => boolean | void;
  /** Left arrow: close the flyout (in a flyout). */
  onLeft?: (item: HTMLElement) => boolean | void;
  onEscape?: () => void;
  /** Backspace: step back (a drill-in). */
  onBack?: () => void;
  onTab?: () => void;
  /** Up from the first row (a menu with a field above it). */
  onTop?: () => void;
  /** A printable key; return true when handled (the search field takes it). */
  onType?: (key: string) => boolean | void;
}

/** The type-ahead buffer of one menu (the shared menu one). */
export type CtxTypeahead = MenuTypeahead;

export const ctxTypeahead = (): CtxTypeahead => menuTypeahead();

/**
 * The APG menu keys for one menu element. Items that share `data-r` are one
 * row: up and down move between rows, left and right along a row. Returns
 * true when the key was handled.
 */
export function ctxMenuKey(
  e: { key: string; target: EventTarget | null; metaKey: boolean; ctrlKey: boolean; altKey: boolean; preventDefault: () => void; stopPropagation: () => void },
  menu: Element,
  type: CtxTypeahead,
  o: CtxKeyOptions = {},
): boolean {
  const target = e.target as HTMLElement | null;
  if (!target || target.closest('[role="menu"]') !== menu) return false;
  if (target.matches('input, textarea')) return false;
  const items = ctxItems(menu);
  const cur = document.activeElement as HTMLElement | null;
  const i = cur ? items.indexOf(cur) : -1;
  const rows: { r: string; els: HTMLElement[] }[] = [];
  items.forEach((it, n) => {
    const r = it.dataset.r ?? `_${n}`;
    let g = rows.find((x) => x.r === r);
    if (!g) {
      g = { r, els: [] };
      rows.push(g);
    }
    g.els.push(it);
  });
  const ri = rows.findIndex((g) => cur && g.els.includes(cur));
  const k = e.key;
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    e.preventDefault();
    if (k === 'ArrowUp' && ri <= 0 && o.onTop) {
      o.onTop();
      return true;
    }
    const n = ri < 0 ? (k === 'ArrowDown' ? 0 : rows.length - 1) : (ri + (k === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
    rows[n]?.els[0]?.focus();
    return true;
  }
  if (k === 'Home' || k === 'End') {
    e.preventDefault();
    (k === 'Home' ? items[0] : items[items.length - 1])?.focus();
    return true;
  }
  if (k === 'ArrowRight' || k === 'ArrowLeft') {
    const g = rows[ri];
    if (g && g.els.length > 1 && cur) {
      e.preventDefault();
      const j = g.els.indexOf(cur) + (k === 'ArrowRight' ? 1 : -1);
      if (j >= 0 && j < g.els.length) g.els[j]?.focus();
      return true;
    }
    const fn = k === 'ArrowRight' ? o.onRight : o.onLeft;
    if (fn && cur && fn(cur) !== false) {
      e.preventDefault();
      return true;
    }
    return false;
  }
  if (k === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    o.onEscape?.();
    return true;
  }
  if (k === 'Tab') {
    o.onTab?.();
    return false;
  }
  if (k === 'Backspace' && o.onBack) {
    e.preventDefault();
    o.onBack();
    return true;
  }
  if (menuIsTypeaheadKey(e)) {
    if (o.onType?.(k) === true) {
      e.preventDefault();
      return true;
    }
    const hit = menuTypeaheadMatch(type, k, items, i >= 0 ? cur : null);
    if (hit) {
      e.preventDefault();
      hit.focus();
      return true;
    }
  }
  return false;
}

/** The time a long press takes to open the menu, in milliseconds. */
export const CTX_LONG_PRESS_MS = 480;

/** Whether the key opens the menu from the keyboard: Shift F10 or the Menu key. */
export const ctxIsMenuKey = (e: { key: string; shiftKey: boolean }) => (e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu';
