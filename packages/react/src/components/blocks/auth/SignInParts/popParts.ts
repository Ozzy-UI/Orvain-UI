import { useEffect, useRef, useState } from 'react';
import { taReducedMotion, motionMs } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';

/** Closes on a press outside the card and the thing that opened it; plays the exit first. */
export function useDismiss(trigger: HTMLElement | null, anchor: HTMLElement | null | undefined, onClose: (refocus: boolean) => void) {
  const popRef = useRef<HTMLElement>(null);
  const [out, setOut] = useState(false);
  const closed = useRef(false);
  const close = (refocus: boolean) => {
    if (closed.current) return;
    closed.current = true;
    trigger?.removeAttribute('aria-activedescendant');
    if (refocus) trigger?.focus({ preventScroll: true });
    if (taReducedMotion()) onClose(refocus);
    else {
      setOut(true);
      setTimeout(() => onClose(refocus), motionMs(undefined, 'fast'));
    }
  };
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const n = e.target as Node;
      if (popRef.current?.contains(n) || trigger?.contains(n) || anchor?.contains(n)) return;
      closeRef.current(false);
    };
    const id = setTimeout(() => document.addEventListener('pointerdown', down, true), 0);
    return () => {
      clearTimeout(id);
      document.removeEventListener('pointerdown', down, true);
    };
  }, [trigger, anchor]);
  return { popRef, out, close };
}

/** The highlight that glides to the active row of a scrolling list. */
export function useGlide(list: React.RefObject<HTMLDivElement | null>, id: string, act: number, deps: unknown[]) {
  const [g, setG] = useState<{ y: number; h: number; snap: boolean } | null>(null);
  const first = useRef(true);
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const el = list.current?.querySelector<HTMLElement>(`[id="${id}-${act}"]`);
      const sc = list.current;
      if (!el || !sc) {
        setG(null);
        return;
      }
      if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
      setG({ y: el.offsetTop, h: el.offsetHeight, snap: first.current || taReducedMotion() });
      first.current = false;
    };
    // A phone sheet (a Drawer) shows its dialog after this runs: measure again once it is laid out.
    if (list.current && !list.current.getClientRects().length && typeof requestAnimationFrame === 'function') {
      const raf = requestAnimationFrame(measure);
      return () => cancelAnimationFrame(raf);
    }
    measure();
    return undefined;
  }, [act, ...deps]);
  return g;
}
