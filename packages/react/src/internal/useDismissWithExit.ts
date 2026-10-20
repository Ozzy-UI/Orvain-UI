import { useCallback, useEffect, useRef, type ForwardedRef } from 'react';
import { flushSync } from 'react-dom';
import { dismissWithExit } from './exitAnimation';

/**
 * A dismiss control (×) that fades and collapses its surface before calling
 * `onDismiss`, so the parent removes something that is already gone. The
 * returned `setRef` also forwards to `ref`.
 */
export function useDismissWithExit<T extends HTMLElement>(
  ref: ForwardedRef<T>,
  onDismiss: (() => void) | undefined,
) {
  const node = useRef<T | null>(null);
  const cancel = useRef<(() => void) | null>(null);
  const latest = useRef(onDismiss);
  latest.current = onDismiss;

  const setRef = useCallback(
    (el: T | null) => {
      node.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );

  useEffect(() => () => cancel.current?.(), []);

  const dismiss = useCallback(() => {
    const el = node.current;
    if (!el) {
      latest.current?.();
      return;
    }
    if (cancel.current) return;
    let inClick = true;
    cancel.current = dismissWithExit(el, () => {
      cancel.current = null;
      // Commit the parent's removal before the closing styles can be cleared.
      if (inClick) latest.current?.();
      else flushSync(() => latest.current?.());
    });
    inClick = false;
  }, []);

  return { setRef, dismiss };
}
