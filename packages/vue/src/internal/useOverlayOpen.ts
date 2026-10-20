import type { ComputedRef, WritableComputedRef } from 'vue';
import type { OverlayCloseReason, OverlayOpenChangeDetails } from '@orvain/utils';
import { useControllableState } from './useControllableState';

export interface UseOverlayOpenOptions {
  /** Controlled open state, usually `() => props.open`. `undefined` lets the overlay own it. */
  open: () => boolean | undefined;
  defaultOpen?: boolean | undefined;
  /** Usually emits `update:open` and `openChange`. */
  onOpenChange: (open: boolean, details: OverlayOpenChangeDetails) => void;
  /** Component name for the controlled/uncontrolled dev warning. */
  name: string;
}

/**
 * Open state of an overlay that only closes itself; same contract as the
 * React hook. `close(reason)` hides an uncontrolled overlay and reports
 * `(false, { reason })` either way, so a bound `open` decides. A request
 * while already closed is dropped, so one gesture (a press outside, then
 * focus leaving) is reported once.
 *
 * Declare `open` with `default: undefined`, or Vue reads an absent Boolean
 * prop as `false` and the overlay is always controlled.
 */
export function useOverlayOpen({
  open,
  defaultOpen = false,
  onOpenChange,
  name,
}: UseOverlayOpenOptions): [WritableComputedRef<boolean> | ComputedRef<boolean>, (reason: OverlayCloseReason) => void] {
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    name: `${name} open`,
  });
  const close = (reason: OverlayCloseReason) => {
    if (!isOpen.value) return;
    setOpen(false);
    onOpenChange(false, { reason });
  };
  return [isOpen, close];
}
