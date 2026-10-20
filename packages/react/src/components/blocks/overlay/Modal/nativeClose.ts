import { useCallback, useRef } from 'react';

/**
 * Close reporting shared by the native-`<dialog>` overlays (Modal, Drawer,
 * Lightbox): `onClose` means "the user asked to close" and fires exactly
 * once per request (×, Escape, backdrop).
 *
 * The native `close` event fires for every close, including the one the
 * component runs itself when the parent sets `open={false}`; reporting that
 * one too reported each Escape / × twice. `close(el)` marks our own
 * close so `onNativeClose` skips it, while a close the browser does on its
 * own (a `<form method="dialog">` submit, a forced Escape) still reaches
 * `onClose` so the parent's `open` state can follow.
 */
export function useNativeClose(onClose: () => void) {
  const own = useRef(false);
  const close = useCallback((el: HTMLDialogElement) => {
    own.current = true;
    el.close();
  }, []);
  const onNativeClose = () => {
    if (own.current) {
      own.current = false;
      return;
    }
    onClose();
  };
  return { close, onNativeClose };
}
