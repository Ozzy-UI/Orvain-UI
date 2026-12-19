/**
 * Framework-free drag and drop for KanbanBoard (React + Vue).
 *
 * Pointer events only (mouse, pen and touch; no HTML5 DnD, no library), plus
 * the keyboard alternative of the "accessible drag and drop" pattern:
 * Space picks a card up, arrow keys move it (up/down within a column,
 * left/right between columns), Space (or Enter) drops it and Escape cancels.
 * Every step is announced through the board's live region.
 *
 * The board stays controlled: nothing in the DOM is moved here. On a drop the
 * controller calls `onMove({ cardId, fromColumn, toColumn, index })`, the app
 * updates its data and re-renders, and the controller puts focus back on the
 * moved card (keyboard drops).
 *
 * DOM contract (set by the components):
 *   [data-kanban-column="<id>"][data-kanban-column-label="<title>"]  column
 *   [data-kanban-card="<id>"][data-kanban-card-label="<title>"]      card
 *   [data-kanban-handle]                                              the card's focus target
 * State the controller writes (styled by the CSS module):
 *   board  [data-kanban-dragging="pointer|keyboard"]
 *   card   [data-kanban-lifted="pointer|keyboard"] (pointer: the card stays as a
 *          dimmed placeholder; a clone with [data-kanban-lifted="preview"]
 *          follows the pointer in a position:fixed layer on <body>, so the
 *          board's scroll box never clips it)
 *   handle tabindex: roving, one Tab stop per column (Up/Down between cards,
 *          Left/Right to the same position in the next column)
 *   column [data-kanban-drop-target]
 *   li     [data-kanban-drop="before|after"]
 */

import { createTranslator } from './i18n';
import { enDataKanban } from './i18n/en/data';
import type { OrvainTranslate } from './i18n/types';

export interface KanbanCardMove {
  cardId: string;
  fromColumn: string;
  toColumn: string;
  /** Index in `toColumn` after the move (the card removed from its old place first). */
  index: number;
  /** Index the card had in `fromColumn`. */
  fromIndex: number;
}

export interface KanbanDndPosition {
  /** Card title. */
  card: string;
  /** Column title the card is over. */
  column: string;
  /** 1-based position in that column. */
  position: number;
  /** Positions in that column. */
  total: number;
  /** Column title the card was picked up from. */
  fromColumn: string;
  fromPosition: number;
  fromTotal: number;
}

export interface KanbanDndAnnouncements {
  pickedUp: (p: KanbanDndPosition) => string;
  moved: (p: KanbanDndPosition) => string;
  dropped: (p: KanbanDndPosition) => string;
  cancelled: (p: KanbanDndPosition) => string;
}

/** The live-region messages in the language of `t` (the board builds its defaults from these). */
export function kanbanAnnouncements(t: OrvainTranslate): KanbanDndAnnouncements {
  return {
    pickedUp: (p) =>
      t('data.kanban.pickedUp', { card: p.card, column: p.column, position: p.position, total: p.total }),
    moved: (p) => t('data.kanban.moved', { card: p.card, column: p.column, position: p.position, total: p.total }),
    dropped: (p) =>
      t(p.column === p.fromColumn && p.position === p.fromPosition ? 'data.kanban.droppedBack' : 'data.kanban.dropped', {
        card: p.card,
        column: p.column,
        position: p.position,
        total: p.total,
      }),
    cancelled: (p) =>
      t('data.kanban.cancelled', {
        card: p.card,
        fromColumn: p.fromColumn,
        fromPosition: p.fromPosition,
        fromTotal: p.fromTotal,
      }),
  };
}

/** The keyboard instructions read with each card, in the language of `t`. */
export function kanbanInstructions(t: OrvainTranslate): string {
  return t('data.kanban.instructions');
}

/** English messages; the board uses `kanbanAnnouncements(t)` for the language in force. */
export const defaultKanbanAnnouncements: KanbanDndAnnouncements = /* @__PURE__ */ kanbanAnnouncements(createTranslator(undefined, enDataKanban));

export const defaultKanbanInstructions = /* @__PURE__ */ kanbanInstructions(createTranslator(undefined, enDataKanban));

export interface KanbanDndOptions {
  onMove: (move: KanbanCardMove) => void;
  /** Writes into the board's aria-live region. */
  announce: (text: string) => void;
  announcements?: Partial<KanbanDndAnnouncements> | undefined;
}

export interface KanbanDndController {
  update: (options: KanbanDndOptions) => void;
  destroy: () => void;
}

type Mode = 'pointer' | 'keyboard';

interface Drag {
  mode: Mode;
  card: HTMLElement;
  cardId: string;
  fromColumn: HTMLElement;
  fromIndex: number;
  fromTotal: number;
  toColumn: HTMLElement;
  index: number;
}

const INTERACTIVE = 'a[href], button, input, select, textarea, [contenteditable], [tabindex]';
const DRAG_THRESHOLD = 6;
const TOUCH_HOLD_MS = 300;
const EDGE = 48;

export function createKanbanDnd(board: HTMLElement, initial: KanbanDndOptions): KanbanDndController {
  let opts = initial;
  let drag: Drag | null = null;
  let lastAnnounced = '';
  // Pointer bookkeeping before the drag starts
  let pending: {
    card: HTMLElement;
    id: number;
    x: number;
    y: number;
    touch: boolean;
    ready: boolean;
    timer: ReturnType<typeof setTimeout> | null;
  } | null = null;
  let offset = { x: 0, y: 0 };
  let suppressSpaceKeyup = false;

  const msgs = (): KanbanDndAnnouncements => ({ ...defaultKanbanAnnouncements, ...opts.announcements });
  const say = (text: string) => {
    // Re-announce identical text (e.g. two moves to the same spot) by toggling a trailing space.
    lastAnnounced = text === lastAnnounced ? `${text} ` : text;
    opts.announce(lastAnnounced);
  };

  const columns = () => Array.from(board.querySelectorAll<HTMLElement>('[data-kanban-column]'));
  const cardsIn = (column: HTMLElement) =>
    Array.from(column.querySelectorAll<HTMLElement>('[data-kanban-card]'));
  const others = (column: HTMLElement, card: HTMLElement) => cardsIn(column).filter((c) => c !== card);
  const columnLabel = (c: HTMLElement) => c.dataset.kanbanColumnLabel ?? c.dataset.kanbanColumn ?? '';
  const cardLabel = (c: HTMLElement) => c.dataset.kanbanCardLabel ?? c.dataset.kanbanCard ?? '';
  const handleOf = (card: HTMLElement) =>
    card.hasAttribute('data-kanban-handle') ? card : card.querySelector<HTMLElement>('[data-kanban-handle]');
  const itemOf = (card: HTMLElement) => (card.parentElement?.tagName === 'LI' ? card.parentElement : card);

  const position = (d: Drag): KanbanDndPosition => ({
    card: cardLabel(d.card),
    column: columnLabel(d.toColumn),
    position: d.index + 1,
    total: others(d.toColumn, d.card).length + 1,
    fromColumn: columnLabel(d.fromColumn),
    fromPosition: d.fromIndex + 1,
    fromTotal: d.fromTotal,
  });

  const clearMarks = () => {
    board.querySelectorAll('[data-kanban-drop]').forEach((el) => el.removeAttribute('data-kanban-drop'));
    board
      .querySelectorAll('[data-kanban-drop-target]')
      .forEach((el) => el.removeAttribute('data-kanban-drop-target'));
  };

  const paint = (d: Drag) => {
    clearMarks();
    d.toColumn.setAttribute('data-kanban-drop-target', '');
    const atOrigin = d.toColumn === d.fromColumn && d.index === d.fromIndex;
    if (atOrigin) return;
    const list = others(d.toColumn, d.card);
    if (d.index < list.length) itemOf(list[d.index]!).setAttribute('data-kanban-drop', 'before');
    else if (list.length > 0) itemOf(list[list.length - 1]!).setAttribute('data-kanban-drop', 'after');
  };

  const start = (card: HTMLElement, mode: Mode) => {
    const column = card.closest<HTMLElement>('[data-kanban-column]');
    const id = card.dataset.kanbanCard;
    if (!column || !board.contains(column) || id == null) return false;
    const all = cardsIn(column);
    drag = {
      mode,
      card,
      cardId: id,
      fromColumn: column,
      fromIndex: all.indexOf(card),
      fromTotal: all.length,
      toColumn: column,
      index: all.indexOf(card),
    };
    board.setAttribute('data-kanban-dragging', mode);
    card.setAttribute('data-kanban-lifted', mode);
    paint(drag);
    say(msgs().pickedUp(position(drag)));
    return true;
  };

  const finish = (drop: boolean) => {
    const d = drag;
    if (!d) return;
    drag = null;
    clearMarks();
    board.removeAttribute('data-kanban-dragging');
    d.card.removeAttribute('data-kanban-lifted');
    dropPreview();
    const p = position(d);
    if (!drop) {
      say(msgs().cancelled(p));
      return;
    }
    say(msgs().dropped(p));
    const fromColumn = d.fromColumn.dataset.kanbanColumn ?? '';
    const toColumn = d.toColumn.dataset.kanbanColumn ?? '';
    if (fromColumn === toColumn && d.index === d.fromIndex) return;
    opts.onMove({ cardId: d.cardId, fromColumn, toColumn, index: d.index, fromIndex: d.fromIndex });
    if (d.mode === 'keyboard') {
      // The app re-renders the card in its new place; put focus back on it.
      const refocus = (tries: number) => {
        const sel = `[data-kanban-card="${window.CSS.escape(d.cardId)}"]`;
        const card = board.querySelector<HTMLElement>(sel);
        const handle = card && handleOf(card);
        if (handle && document.activeElement !== handle) {
          activate(handle);
          handle.focus({ preventScroll: false });
        }
        if (tries > 0) requestAnimationFrame(() => refocus(tries - 1));
      };
      requestAnimationFrame(() => refocus(2));
    }
  };

  const moveTo = (column: HTMLElement, index: number) => {
    if (!drag) return;
    const max = others(column, drag.card).length;
    const next = Math.max(0, Math.min(index, max));
    if (column === drag.toColumn && next === drag.index) return;
    drag.toColumn = column;
    drag.index = next;
    paint(drag);
    say(msgs().moved(position(drag)));
  };

  /* ───────────── Roving tabindex ───────────── */
  const handlesIn = (column: HTMLElement) =>
    cardsIn(column)
      .map((c) => handleOf(c))
      .filter((h): h is HTMLElement => h != null);
  const activate = (handle: HTMLElement) => {
    const column = handle.closest<HTMLElement>('[data-kanban-column]');
    if (!column) return;
    handlesIn(column).forEach((h) => h.setAttribute('tabindex', h === handle ? '0' : '-1'));
  };
  // One Tab stop per column: keep the current one, else the first card.
  const normalize = () => {
    columns().forEach((column) => {
      const hs = handlesIn(column);
      const current = hs.find((h) => h === document.activeElement) ?? hs.find((h) => h.getAttribute('tabindex') === '0') ?? hs[0];
      hs.forEach((h) => h.setAttribute('tabindex', h === current ? '0' : '-1'));
    });
  };
  const focusHandle = (h: HTMLElement | null | undefined) => {
    if (!h) return;
    activate(h);
    h.focus();
    h.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const navigate = (handle: HTMLElement, key: string) => {
    const card = handle.closest<HTMLElement>('[data-kanban-card]');
    const column = card?.closest<HTMLElement>('[data-kanban-column]');
    if (!card || !column) return false;
    const hs = handlesIn(column);
    const i = hs.indexOf(handle);
    const vertical: Record<string, HTMLElement | undefined> = {
      ArrowUp: hs[i - 1],
      ArrowDown: hs[i + 1],
      Home: hs[0],
      End: hs[hs.length - 1],
    };
    if (key in vertical) {
      focusHandle(vertical[key]);
      return true;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const step = (key === 'ArrowRight') !== (getComputedStyle(board).direction === 'rtl') ? 1 : -1;
      const cols = columns();
      // Same position in the next column that has cards (empty ones are skipped).
      for (let c = cols.indexOf(column) + step; c >= 0 && c < cols.length; c += step) {
        const other = handlesIn(cols[c]!);
        if (other.length) {
          focusHandle(other[Math.min(i, other.length - 1)]);
          break;
        }
      }
      return true;
    }
    return false;
  };
  const onFocusIn = (e: FocusEvent) => {
    const t = e.target as HTMLElement;
    if (t.hasAttribute?.('data-kanban-handle')) activate(t);
  };
  const observer = new window.MutationObserver(() => {
    if (!drag) normalize();
  });
  observer.observe(board, { childList: true, subtree: true });
  normalize();

  /* ───────────── Keyboard ───────────── */
  const onKeyDown = (e: KeyboardEvent) => {
    if (drag?.mode === 'pointer') {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish(false);
      }
      return;
    }
    const target = e.target as HTMLElement;
    if (!drag) {
      if (!target.hasAttribute('data-kanban-handle')) return;
      if (e.key !== ' ') {
        if (!e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && navigate(target, e.key)) e.preventDefault();
        return;
      }
      const card = target.closest<HTMLElement>('[data-kanban-card]');
      if (!card) return;
      e.preventDefault();
      suppressSpaceKeyup = true;
      start(card, 'keyboard');
      return;
    }
    const d = drag;
    const cols = columns();
    const ci = cols.indexOf(d.toColumn);
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        moveTo(d.toColumn, d.index - 1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        moveTo(d.toColumn, d.index + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowRight': {
        e.preventDefault();
        const step = (e.key === 'ArrowRight') !== (getComputedStyle(board).direction === 'rtl') ? 1 : -1;
        const col = cols[ci + step];
        if (col) {
          moveTo(col, d.index);
          col.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        }
        break;
      }
      case ' ':
      case 'Enter':
        e.preventDefault();
        suppressSpaceKeyup = e.key === ' ';
        finish(true);
        break;
      case 'Escape':
        e.preventDefault();
        finish(false);
        break;
      case 'Tab':
        finish(false);
        break;
      default:
    }
  };
  // A <button> handle activates on Space keyup; swallow the keyup we used.
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' && suppressSpaceKeyup) {
      e.preventDefault();
      suppressSpaceKeyup = false;
    }
  };
  const onFocusOut = (e: FocusEvent) => {
    if (drag?.mode !== 'keyboard') return;
    const next = e.relatedTarget as Node | null;
    if (next && drag.card.contains(next)) return;
    finish(false);
  };

  /* ───────────── Pointer ───────────── */
  const targetFromPoint = (x: number, y: number) => {
    if (!drag) return;
    const el = document.elementFromPoint(x, y);
    let column = el?.closest<HTMLElement>('[data-kanban-column]') ?? null;
    if (!column || !board.contains(column)) {
      // Below or above a short column: take the column under the pointer's x.
      column =
        columns().find((c) => {
          const r = c.getBoundingClientRect();
          return x >= r.left && x <= r.right;
        }) ?? null;
    }
    if (!column) return;
    const list = others(column, drag.card);
    let index = list.length;
    for (let i = 0; i < list.length; i += 1) {
      const r = list[i]!.getBoundingClientRect();
      if (y < r.top + r.height / 2) {
        index = i;
        break;
      }
    }
    moveTo(column, index);
  };

  // Drag preview: a clone in a position:fixed layer (outside the board's
  // overflow), sized like the card.
  let preview: HTMLElement | null = null;
  let pointer = { x: 0, y: 0 };
  let raf = 0;
  const makePreview = (card: HTMLElement) => {
    const r = card.getBoundingClientRect();
    const clone = card.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    clone.removeAttribute('tabindex');
    clone.querySelectorAll('[tabindex], a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
    clone.removeAttribute('data-kanban-card');
    clone.removeAttribute('data-kanban-handle');
    clone.setAttribute('aria-hidden', 'true');
    clone.setAttribute('data-kanban-lifted', 'preview');
    Object.assign(clone.style, {
      position: 'fixed',
      left: '0px',
      top: '0px',
      width: `${r.width}px`,
      margin: '0',
      zIndex: 'var(--orvain-z-index-popover)',
      pointerEvents: 'none',
    });
    document.body.appendChild(clone);
    preview = clone;
  };
  const placePreview = () => {
    if (preview) preview.style.transform = `translate(${pointer.x - offset.x}px, ${pointer.y - offset.y}px)`;
  };
  const dropPreview = () => {
    preview?.remove();
    preview = null;
    cancelAnimationFrame(raf);
    raf = 0;
  };
  // Auto-scroll while the pointer rests near the board's left/right edge;
  // faster the closer it gets.
  const tick = () => {
    raf = 0;
    if (drag?.mode !== 'pointer') return;
    const r = board.getBoundingClientRect();
    const { x, y } = pointer;
    let dx = 0;
    if (x < r.left + EDGE) dx = -Math.ceil((EDGE - Math.max(0, x - r.left)) / 3);
    else if (x > r.right - EDGE) dx = Math.ceil((EDGE - Math.max(0, r.right - x)) / 3);
    if (dx !== 0) {
      const before = board.scrollLeft;
      board.scrollLeft += dx;
      if (board.scrollLeft !== before) targetFromPoint(x, y);
    }
    raf = requestAnimationFrame(tick);
  };

  const beginPointerDrag = () => {
    if (!pending) return;
    const { card, x, y } = pending;
    const r = card.getBoundingClientRect();
    offset = { x: x - r.left, y: y - r.top };
    if (!start(card, 'pointer')) return;
    makePreview(card);
    pointer = { x, y };
    placePreview();
    raf = requestAnimationFrame(tick);
    // Swallow the click that follows the drop (armed on pointerup).
    armSwallow = (ev: Event) => {
      ev.preventDefault();
      ev.stopPropagation();
    };
  };
  let armSwallow: ((ev: Event) => void) | null = null;

  const onPointerDown = (e: PointerEvent) => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    const target = e.target as HTMLElement;
    const card = target.closest<HTMLElement>('[data-kanban-card]');
    if (!card || !board.contains(card)) return;
    const control = target.closest(INTERACTIVE);
    if (control && control !== card && !control.hasAttribute('data-kanban-handle')) return;
    const touch = e.pointerType === 'touch';
    pending = { card, id: e.pointerId, x: e.clientX, y: e.clientY, touch, ready: !touch, timer: null };
    if (touch) {
      pending.timer = setTimeout(() => {
        if (pending) pending.ready = true;
      }, TOUCH_HOLD_MS);
    }
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (pending && e.pointerId === pending.id && !drag) {
      const far = Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > DRAG_THRESHOLD;
      if (!far) return;
      if (!pending.ready) {
        // Touch moved before the hold: it's a scroll, not a drag.
        stopPointer();
        return;
      }
      beginPointerDrag();
    }
    if (drag?.mode !== 'pointer') return;
    pointer = { x: e.clientX, y: e.clientY };
    placePreview();
    targetFromPoint(e.clientX, e.clientY);
  };

  const stopPointer = () => {
    if (pending?.timer) clearTimeout(pending.timer);
    pending = null;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
  };

  const onPointerUp = () => {
    const wasDragging = drag?.mode === 'pointer';
    stopPointer();
    if (!wasDragging) return;
    if (armSwallow) {
      const swallow = armSwallow;
      armSwallow = null;
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
    }
    finish(true);
  };
  const onPointerCancel = () => {
    const wasDragging = drag?.mode === 'pointer';
    stopPointer();
    armSwallow = null;
    if (wasDragging) finish(false);
  };

  // While a touch drag runs, stop the page from panning.
  const onTouchMove = (e: TouchEvent) => {
    if (drag?.mode === 'pointer' || pending?.ready) e.preventDefault();
  };
  const onContextMenu = (e: Event) => {
    if (drag || pending?.touch) e.preventDefault();
  };
  // Links and images inside cards would start a native drag.
  const onDragStart = (e: Event) => {
    if ((e.target as HTMLElement | null)?.closest?.('[data-kanban-card]')) e.preventDefault();
  };

  board.addEventListener('keydown', onKeyDown);
  board.addEventListener('keyup', onKeyUp);
  board.addEventListener('focusout', onFocusOut);
  board.addEventListener('focusin', onFocusIn);
  board.addEventListener('pointerdown', onPointerDown);
  board.addEventListener('touchmove', onTouchMove, { passive: false });
  board.addEventListener('contextmenu', onContextMenu);
  board.addEventListener('dragstart', onDragStart);

  return {
    update(next) {
      opts = next;
    },
    destroy() {
      if (drag) finish(false);
      stopPointer();
      board.removeEventListener('keydown', onKeyDown);
      board.removeEventListener('keyup', onKeyUp);
      board.removeEventListener('focusout', onFocusOut);
      board.removeEventListener('focusin', onFocusIn);
      observer.disconnect();
      dropPreview();
      board.removeEventListener('pointerdown', onPointerDown);
      board.removeEventListener('touchmove', onTouchMove);
      board.removeEventListener('contextmenu', onContextMenu);
      board.removeEventListener('dragstart', onDragStart);
    },
  };
}
