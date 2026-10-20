import { useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { startExit } from './exitAnimation';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

/**
 * Keeps a conditionally rendered surface (menu, popover, tooltip) mounted after
 * `open` turns false until its `[data-closing]` exit animation ends.
 *
 * Render the surface while `present` is true and attach `ref` (or pass the
 * component's own ref). A re-open mid-exit cancels the exit and keeps the same
 * node; under reduced motion the surface unmounts at once.
 */
export function usePresence<T extends HTMLElement = HTMLElement>(
  open: boolean,
  existingRef?: RefObject<T | null>,
): { present: boolean; ref: RefObject<T | null> } {
  const ownRef = useRef<T | null>(null);
  const ref = existingRef ?? ownRef;
  const [present, setPresent] = useState(open);
  // Mount in the same render that opens, so nothing waits a frame.
  if (open && !present) setPresent(true);

  useIsomorphicLayoutEffect(() => {
    if (open || !present) return undefined;
    const el = ref.current;
    if (!el) {
      setPresent(false);
      return undefined;
    }
    let inEffect = true;
    const cancel = startExit(el, (undo) => {
      if (inEffect) {
        // Ended at once (reduced motion): this commit runs before any paint.
        undo();
        setPresent(false);
        return;
      }
      // Unmount (or hide) before the closing styles are cleared, so the
      // surface never shows again for a frame.
      flushSync(() => setPresent(false));
      undo();
    });
    inEffect = false;
    return cancel;
  }, [open, present, ref]);

  return { present: open || present, ref };
}
