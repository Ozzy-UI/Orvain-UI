import { onMounted, type Ref } from 'vue';

export interface BackdropDismissOptions {
  /** Read on every press. Defaults to always on. */
  enabled?: () => boolean;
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
 * The `<dialog>` stays mounted (v-show), so it is wired once, on mount.
 */
export function useBackdropDismiss(
  dialogRef: Ref<HTMLElement | null>,
  onDismiss: () => void,
  { enabled = () => true, requirePressStart = true }: BackdropDismissOptions = {},
) {
  onMounted(() => {
    const el = dialogRef.value;
    if (!el) return;
    let downOnBackdrop = false;
    // Both listeners sit on the component's own <dialog> and go away with it.
    el.addEventListener('pointerdown', (e) => {
      downOnBackdrop = isBackdrop(el, e.target);
    });
    el.addEventListener('click', (e) => {
      if (enabled() && isBackdrop(el, e.target) && (downOnBackdrop || !requirePressStart)) onDismiss();
    });
  });
}

/** The backdrop: the dialog element itself (its `::backdrop`), or the Scrim a
 *  contained dialog draws as its own child. */
function isBackdrop(el: HTMLElement, target: EventTarget | null): boolean {
  if (target === el) return true;
  return target instanceof HTMLElement && target.parentElement === el && target.hasAttribute('data-scrim');
}
