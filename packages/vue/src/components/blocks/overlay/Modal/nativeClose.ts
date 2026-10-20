/**
 * Close reporting shared by the native-`<dialog>` overlays (Modal,
 * Drawer, Lightbox): the event means "the user asked to close" and is
 * emitted exactly once per request (×, Escape, backdrop).
 *
 * The native `close` event fires for every close, including the one the
 * component runs itself when the parent sets `open` to false; re-emitting
 * that one too emitted `close` twice per Escape / ×. `close(el)` marks our
 * own close so `onNativeClose` skips it, while a close the browser does on
 * its own (a `<form method="dialog">` submit, a forced Escape) still emits
 * so the parent's `open` state can follow.
 */
export function useNativeClose(onClose: () => void) {
  let own = false;
  const close = (el: HTMLDialogElement) => {
    own = true;
    el.close();
  };
  const onNativeClose = () => {
    if (own) {
      own = false;
      return;
    }
    onClose();
  };
  return { close, onNativeClose };
}
