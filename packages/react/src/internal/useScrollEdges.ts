import { useState, type RefObject } from 'react';
import { scrollEdges, watchScroll, type ScrollAxis, type ScrollEdges } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

const NONE: ScrollEdges = { start: false, end: false };

/**
 * Which edges of the element in `ref` have content scrolled out of view, kept
 * current as it scrolls, resizes or its children change. Off (both false)
 * while `live` is false. Measured before paint, so a fade never flashes in.
 */
export function useScrollEdges(ref: RefObject<HTMLElement | null>, axis: ScrollAxis, live = true): ScrollEdges {
  const [edges, setEdges] = useState<ScrollEdges>(NONE);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!live || !el) {
      setEdges(NONE);
      return undefined;
    }
    return watchScroll(el, () => {
      const next = scrollEdges(el, axis);
      setEdges((o) => (o.start === next.start && o.end === next.end ? o : next));
    });
  }, [ref, axis, live]);
  return edges;
}
