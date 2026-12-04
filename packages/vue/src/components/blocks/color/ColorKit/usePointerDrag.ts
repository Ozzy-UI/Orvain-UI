import { startDrag } from '@orvain/utils';

export interface PointerDragHandlers {
  move: (e: PointerEvent, box: DOMRect) => void;
  /** Return false to ignore the press (a different part handles it). */
  start?: (e: PointerEvent) => boolean | void;
  end?: () => void;
  /** Toggles a dragging class. */
  dragging?: (on: boolean) => void;
}
/** `@pointerdown` handler for an element that is dragged: captures the pointer, reports moves, ends on release. */
export function usePointerDrag(h: PointerDragHandlers) {
  return (e: PointerEvent) => {
    if (e.button !== 0) return;
    if (h.start?.(e) === false) return;
    e.preventDefault();
    h.dragging?.(true);
    startDrag(e.currentTarget as HTMLElement, e, {
      move: (ev, box) => h.move(ev, box),
      end: () => {
        h.dragging?.(false);
        h.end?.();
      },
    });
  };
}
