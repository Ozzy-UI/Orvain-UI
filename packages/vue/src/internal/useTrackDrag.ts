import { ref } from 'vue';

export interface TrackDragOptions {
  /** 0..1 position of the pointer along the track. */
  fraction: (e: PointerEvent) => number;
  /** A press that starts something else. */
  ignore?: ((e: PointerEvent) => boolean) | undefined;
  onDown: (e: PointerEvent, f: number) => void;
  onMove: (e: PointerEvent, f: number) => void;
  onUp?: (() => void) | undefined;
}

/** Pointer handlers for a track: press, drag with the pointer captured, release. Bind `handlers` with `v-bind`. */
export function useTrackDrag(opts: TrackDragOptions) {
  const dragging = ref(false);
  let down = false;
  const onPointerdown = (e: PointerEvent) => {
    if (e.button !== 0 || opts.ignore?.(e)) return;
    down = true;
    dragging.value = true;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    opts.onDown(e, opts.fraction(e));
    e.preventDefault();
  };
  const onPointermove = (e: PointerEvent) => {
    if (down) opts.onMove(e, opts.fraction(e));
  };
  const end = (e: PointerEvent) => {
    if (!down) return;
    down = false;
    dragging.value = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      /* the capture is already gone */
    }
    opts.onUp?.();
  };
  return { dragging, handlers: { onPointerdown, onPointermove, onPointerup: end, onPointercancel: end } };
}
