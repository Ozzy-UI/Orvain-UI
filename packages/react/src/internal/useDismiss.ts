import { useEffect, useRef, type RefObject } from 'react';
import { addDismissLayer, type DismissReason } from '@orvain/utils';

export type { DismissReason };

export interface UseDismissOptions {
  /** Listen only while the surface is open. */
  open: boolean;
  /** Asks the owner to close (set `open` to false; `usePresence` then plays the exit). */
  onDismiss: (reason: DismissReason, event: Event) => void;
  /** Elements that count as inside: the surface, its trigger, any portalled part. */
  ignore: ReadonlyArray<RefObject<Element | null>>;
  /** Close on a pointer press outside. Default `true`. */
  outsidePress?: boolean | undefined;
  /** Close on Escape while this is the topmost open surface. Default `true`. */
  escapeKey?: boolean | undefined;
  /** Close when focus moves outside. Default `false`. */
  focusOut?: boolean | undefined;
}

/**
 * Light-dismiss for an open surface: a pointer press outside, Escape, or
 * (opt-in) focus leaving closes it. Nested surfaces stack, so Escape closes
 * the innermost first and a press inside a submenu or portalled popover
 * doesn't close its parent. Put the trigger in `ignore`, or its own click
 * would re-open what the press just closed.
 *
 * It only reports the request: the owner flips `open`, and `usePresence`
 * keeps the surface mounted for its exit animation.
 */
export function useDismiss({
  open,
  onDismiss,
  ignore,
  outsidePress = true,
  escapeKey = true,
  focusOut = false,
}: UseDismissOptions): void {
  // Read at event time, so inline callbacks and ref arrays don't re-register the layer.
  const latest = useRef({ onDismiss, ignore });
  latest.current = { onDismiss, ignore };

  useEffect(() => {
    if (!open) return undefined;
    return addDismissLayer({
      getElements: () => latest.current.ignore.map((ref) => ref.current),
      onDismiss: (reason, event) => latest.current.onDismiss(reason, event),
      outsidePress,
      escapeKey,
      focusOut,
    });
  }, [open, outsidePress, escapeKey, focusOut]);
}
