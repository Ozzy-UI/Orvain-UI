import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

export interface TrackDragOptions {
  /** 0..1 position of the pointer along the track. */
  fraction: (e: PointerEvent<HTMLElement>) => number;
  /** A press that starts something else (the paddle's own press-to-step). */
  ignore?: ((e: PointerEvent<HTMLElement>) => boolean) | undefined;
  onDown: (e: PointerEvent<HTMLElement>, f: number) => void;
  onMove: (e: PointerEvent<HTMLElement>, f: number) => void;
  onUp?: (() => void) | undefined;
}

/** Pointer handlers for a track: press, drag with the pointer captured, release. */
export function useTrackDrag(opts: TrackDragOptions) {
  const o = useRef(opts);
  useEffect(() => {
    o.current = opts;
  });
  const down = useRef(false);
  const [dragging, setDragging] = useState(false);
  const onPointerDown = useCallback((e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || o.current.ignore?.(e)) return;
    down.current = true;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    o.current.onDown(e, o.current.fraction(e));
    e.preventDefault();
  }, []);
  const onPointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    if (down.current) o.current.onMove(e, o.current.fraction(e));
  }, []);
  const end = useCallback((e: PointerEvent<HTMLElement>) => {
    if (!down.current) return;
    down.current = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      /* the capture is already gone */
    }
    o.current.onUp?.();
  }, []);
  return { dragging, handlers: { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end } };
}
