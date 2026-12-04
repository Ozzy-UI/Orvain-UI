import { useCallback, useRef, type RefObject } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';

/**
 * A button whose label changes: call `capture()` just before the state changes and
 * the button's width eases from the old label's to the new one's (one shared
 * element). Skipped for reduced motion. Internal to the activity feed blocks.
 */
export function useWidthMorph(ref: RefObject<HTMLElement | null>, dep: unknown) {
  const from = useRef<number | null>(null);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    const f = from.current;
    from.current = null;
    if (!el || f == null || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) return undefined;
    const to = el.offsetWidth;
    el.style.width = `${f}px`;
    void el.offsetWidth;
    el.style.width = `${to}px`;
    const id = setTimeout(() => {
      el.style.width = '';
    }, 420);
    return () => clearTimeout(id);
  }, [dep, ref]);
  return useCallback(() => {
    from.current = ref.current?.offsetWidth ?? null;
  }, [ref]);
}
