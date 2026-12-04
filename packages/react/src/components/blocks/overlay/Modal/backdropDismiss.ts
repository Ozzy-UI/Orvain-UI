import { useEffect, useRef, type RefObject } from 'react';

export interface BackdropDismissOptions {
  /** Read on every press, so it can change without re-subscribing. Defaults to true. */
  enabled?: boolean;
  /** Only a press that also *started* on the backdrop closes. A text selection
   *  dragged out of the card and released outside fires `click` on the
   *  `<dialog>` too, and must not dismiss it. Defaults to true. */
  requirePressStart?: boolean;
}

/**
 * Backdrop press for the native-`<dialog>` overlays (Modal, Drawer, Lightbox).
 * A press on a modal dialog's `::backdrop` targets the `<dialog>` element
 * itself, never its content, so that is what this listens for. It is a pointer
 * convenience only: the keyboard way out is Escape (the dialog's `cancel`
 * event) and the × / Cancel buttons. The listeners go on the element directly
 * because the `<dialog>` is not a control and gets no click handler of its own.
 */
export function useBackdropDismiss(
  dialogRef: RefObject<HTMLElement | null>,
  onDismiss: () => void,
  { enabled = true, requirePressStart = true }: BackdropDismissOptions = {},
) {
  // Latest values, read at press time: a new callback must not re-subscribe.
  const latest = useRef({ onDismiss, enabled, requirePressStart });
  latest.current = { onDismiss, enabled, requirePressStart };

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    let downOnBackdrop = false;
    const onPointerDown = (e: PointerEvent) => {
      downOnBackdrop = isBackdrop(el, e.target);
    };
    const onClick = (e: MouseEvent) => {
      const { onDismiss: dismiss, enabled: on, requirePressStart: guard } = latest.current;
      if (!on || !isBackdrop(el, e.target)) return;
      if (guard && !downOnBackdrop) return;
      dismiss();
    };
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('click', onClick);
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('click', onClick);
    };
  }, [dialogRef]);
}

/** The backdrop: the dialog element itself (its `::backdrop`), or the Scrim a
 *  contained dialog draws as its own child. */
function isBackdrop(el: HTMLElement, target: EventTarget | null): boolean {
  if (target === el) return true;
  return target instanceof HTMLElement && target.parentElement === el && target.hasAttribute('data-scrim');
}
