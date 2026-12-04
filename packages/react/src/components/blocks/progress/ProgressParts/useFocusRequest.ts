import { useCallback, useRef } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';

/** Moves focus to a named element once the render that makes it exist has committed. */
export function useFocusRequest() {
  const targets = useRef(new Map<string, HTMLElement>());
  const pending = useRef<string | null>(null);
  useIsomorphicLayoutEffect(() => {
    if (!pending.current) return;
    const el = targets.current.get(pending.current);
    if (el) {
      el.focus();
      pending.current = null;
    }
  });
  /** A ref callback that files the element under these names. */
  const register = useCallback(
    (...names: string[]) =>
      (el: HTMLElement | null) => {
        names.forEach((name) => {
          if (el) targets.current.set(name, el);
          else targets.current.delete(name);
        });
      },
    [],
  );
  /** Call before the state change that renders the target. */
  const request = useCallback((name: string) => {
    pending.current = name;
  }, []);
  return { register, request };
}
