import { useCallback, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { startDrag } from '@orvain/utils';

export interface PointerDragHandlers {
  move: (e: PointerEvent, box: DOMRect) => void;
  /** Return false to ignore the press (a different part handles it). */
  start?: ((e: ReactPointerEvent<HTMLElement>) => boolean | void) | undefined;
  end?: (() => void) | undefined;
  /** Toggles a dragging class. */
  dragging?: ((on: boolean) => void) | undefined;
}
/** `onPointerDown` for an element that is dragged: captures the pointer, reports moves, ends on release. */
export function usePointerDrag(h: PointerDragHandlers) {
  const ref = useRef(h);
  ref.current = h;
  return useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    if (ref.current.start?.(e) === false) return;
    e.preventDefault();
    ref.current.dragging?.(true);
    startDrag(e.currentTarget, e.nativeEvent, {
      move: (ev, box) => ref.current.move(ev, box),
      end: () => {
        ref.current.dragging?.(false);
        ref.current.end?.();
      },
    });
  }, []);
}
