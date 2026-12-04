/** Pointer capture for a track or dial: `onPos` gets the pointer on press and while it moves; the element (or `focusTarget`) takes focus. Bind the result with `v-on`. */
export function useProgressDrag(onPos: (e: PointerEvent) => void, focusTarget?: () => HTMLElement | null) {
  let down = false;
  const stop = (e: PointerEvent) => {
    if (!down) return;
    down = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };
  return {
    pointerdown: (e: PointerEvent) => {
      if (e.button) return;
      down = true;
      const el = e.currentTarget as HTMLElement;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* a synthetic pointer has no capture */
      }
      onPos(e);
      (focusTarget?.() ?? el).focus({ preventScroll: true });
    },
    pointermove: (e: PointerEvent) => {
      if (down) onPos(e);
    },
    pointerup: stop,
    pointercancel: stop,
  };
}
