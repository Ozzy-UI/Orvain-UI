import { useRef, type PointerEvent } from 'react';

/** Pointer capture for a track or dial: `onPos` gets the pointer on press and while it moves; the element takes focus. */
export function useProgressDrag(onPos: (e: PointerEvent<HTMLElement>) => void, focusTarget?: () => HTMLElement | null) {
  const down = useRef(false);
  const stop = (e: PointerEvent<HTMLElement>) => {
    if (!down.current) return;
    down.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button) return;
      down.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* a synthetic pointer has no capture */
      }
      onPos(e);
      (focusTarget?.() ?? e.currentTarget).focus({ preventScroll: true });
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (down.current) onPos(e);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
  };
}
