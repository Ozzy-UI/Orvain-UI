import { useEffect, useRef } from 'react';
import { flyFrom, placePane, reducedMotion, spotOf, watchPane } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';

/** A pane that slides under the checked child of its box. */
export function usePane(value: string) {
  const box = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLSpanElement>(null);
  useEffect(() => watchPane(box.current, pane.current), []);
  useIsomorphicLayoutEffect(() => {
    placePane(box.current, pane.current, reducedMotion());
  }, [value]);
  return { box, pane };
}

/**
 * A tag that flies from the row it was in to the row it is in now: give the same `memo` to the tag of every row,
 * and `root` (a positioned ancestor) to measure against.
 */
export function useFlight(memo: { current: { x: number; y: number } | null }, root: () => HTMLElement | null) {
  const el = useRef<HTMLSpanElement>(null);
  useIsomorphicLayoutEffect(() => {
    const node = el.current;
    const box = root();
    if (!node || !box) return;
    if (memo.current) flyFrom(node, memo.current, box, reducedMotion());
    memo.current = spotOf(node, box);
  });
  return el;
}
