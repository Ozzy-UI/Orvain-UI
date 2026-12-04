/**
 * Pointer and placement helpers shared by the React and Vue colour blocks.
 * They attach listeners and do arithmetic; they never create markup.
 */

export interface DragHandlers {
  /** Called with the pointer position and the element's box on press and on every move. */
  move: (e: PointerEvent, box: DOMRect) => void;
  /** Pointer released or cancelled. */
  end?: () => void;
}
/** Captures the pointer on `el` until it is released. Returns a function that ends the drag early. */
export function startDrag(el: HTMLElement, down: PointerEvent, h: DragHandlers): () => void {
  try {
    el.setPointerCapture(down.pointerId);
  } catch {
    /* the pointer is already gone */
  }
  const at = (ev: PointerEvent) => h.move(ev, el.getBoundingClientRect());
  const up = () => {
    el.removeEventListener('pointermove', at);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    h.end?.();
  };
  at(down);
  el.addEventListener('pointermove', at);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return up;
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
export type PopoverSide = 'below' | 'below-start' | 'right';
export interface PopoverPlacement {
  left: number;
  top: number;
  used: 'below' | 'above' | 'right';
  /** Tail position (px inside the popover) and the side it sits on. */
  tail: { side: 'top' | 'bottom' | 'left'; offset: number } | null;
}
const clampPx = (n: number, a: number, b: number) => Math.max(a, Math.min(n, b));

/** Places a popover inside its host (never in an overflow-hidden parent), beside or under an anchor, kept inside the host. */
export function placePopover(o: {
  /** The host's inner size. */
  host: { w: number; h: number };
  /** The anchor's box relative to the host. */
  anchor: Box;
  pop: { w: number; h: number };
  side?: PopoverSide;
  tail?: boolean;
}): PopoverPlacement {
  const { host: H, anchor: a, pop: p } = o;
  const side = o.side ?? 'below';
  const aw = a.right - a.left;
  const ah = a.bottom - a.top;
  let left = 0;
  let top = 0;
  let used: PopoverPlacement['used'] = 'below';
  if (side === 'right') {
    left = a.right + 12;
    top = a.top + ah / 2 - p.h / 2;
    used = 'right';
    if (left + p.w > H.w - 4) used = 'below';
  }
  if (used === 'below') {
    left = a.left + aw / 2 - p.w / 2;
    top = a.bottom + 10;
    if (p.w >= H.w - 8 || side === 'below-start') left = a.left;
    if (side === 'right') left = a.left + 4;
    if (top + p.h > H.h - 4 && a.top - p.h - 10 > 4) {
      top = a.top - p.h - 10;
      used = 'above';
    }
  }
  left = clampPx(left, 4, H.w - p.w - 4);
  top = clampPx(top, 4, Math.max(4, H.h - p.h - 4));
  let tail: PopoverPlacement['tail'] = null;
  if (o.tail) {
    if (used === 'right') tail = { side: 'left', offset: clampPx(a.top + ah / 2 - top - 6, 12, p.h - 24) };
    else if (used === 'below') tail = { side: 'top', offset: side === 'right' ? 16 : clampPx(a.left + aw / 2 - left - 6, 12, p.w - 24) };
    else tail = { side: 'bottom', offset: clampPx(a.left + aw / 2 - left - 6, 12, p.w - 24) };
  }
  return { left, top, used, tail };
}

/** A tip above its anchor (never over a field's text), flipped under it near the top edge and kept inside the host. */
export function placeTip(o: { host: { w: number; h: number }; anchor: Box; tip: { w: number; h: number } }): { left: number; top: number } {
  const { host, anchor: a, tip } = o;
  let top = a.top - tip.h - 8;
  if (top < 6) top = a.bottom + 8;
  const left = clampPx(a.left + (a.right - a.left) / 2 - tip.w / 2, 8, host.w - tip.w - 8);
  return { left, top };
}

/** An anchor's box relative to a host element. */
export function boxIn(host: Element, el: Element): Box {
  const hr = host.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { left: r.left - hr.left, top: r.top - hr.top, right: r.right - hr.left, bottom: r.bottom - hr.top };
}
