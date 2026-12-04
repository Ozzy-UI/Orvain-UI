import { useCallback, useRef } from 'react';
import type { OverlayCloseReason, OverlayOpenChangeDetails } from '@orvain/utils';
import { useControllableState } from './useControllableState';

export interface UseOverlayOpenOptions {
  /** Controlled open state. `undefined` lets the overlay own it (`defaultOpen`). */
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean, details: OverlayOpenChangeDetails) => void) | undefined;
  /** Component name for the controlled/uncontrolled dev warning. */
  name: string;
}

/**
 * Open state of an overlay that only closes itself: `close(reason)` hides an
 * uncontrolled overlay and reports `onOpenChange(false, { reason })` either
 * way, so a controlled parent decides. A request while already closed is
 * dropped, so one gesture (a press outside, then focus leaving) is reported once.
 *
 * The third entry, `open()`, shows an uncontrolled overlay (for an overlay
 * that opens itself, e.g. on a keyboard shortcut) and returns whether it was
 * closed; it reports nothing, so the caller tells its parent.
 */
export function useOverlayOpen({
  open,
  defaultOpen = false,
  onOpenChange,
  name,
}: UseOverlayOpenOptions): [boolean, (reason: OverlayCloseReason) => void, () => boolean] {
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, name: `${name} open` });
  const latest = useRef(onOpenChange);
  latest.current = onOpenChange;
  const openRef = useRef(isOpen);
  openRef.current = isOpen;
  const close = useCallback(
    (reason: OverlayCloseReason) => {
      if (!openRef.current) return;
      setOpen(false);
      latest.current?.(false, { reason });
    },
    [setOpen],
  );
  const show = useCallback(() => {
    if (openRef.current) return false;
    setOpen(true);
    return true;
  }, [setOpen]);
  return [isOpen, close, show];
}
