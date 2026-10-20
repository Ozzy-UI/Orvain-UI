import { useRef, useState, type RefObject } from 'react';
import {
  autoUpdate,
  hideFromTopLayer,
  placeFloating,
  showInTopLayer,
  type FloatingAnchor,
  type FloatingLayout,
  type PlaceFloatingOptions,
} from '@orvain/utils';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
import styles from '@orvain/styles/internal/Floating.module.css';

/** Add to the panel's className: the shared fixed-position / top-layer base. */
export const floatingClass = styles.floating;

export interface UseFloatingOptions extends PlaceFloatingOptions {
  /** Place the panel while true. Pass `usePresence`'s `present` so it keeps
   *  its place (and the top layer) during the exit animation. */
  open: boolean;
  /** The element (or virtual point) the panel hangs from. */
  anchor: RefObject<Element | null> | (() => FloatingAnchor | null);
  floating: RefObject<HTMLElement | null>;
  /** Promote the panel to the top layer. Default true. */
  topLayer?: boolean;
  /** Options read from the mounted panel on every update (e.g. tail sizes
   *  from its CSS custom properties); merged over the others. */
  measure?: (floating: HTMLElement) => PlaceFloatingOptions;
  /** Re-place when this value changes (e.g. the row a submenu hangs from). */
  updateOn?: unknown;
}

const sameLayout = (a: FloatingLayout | null, b: FloatingLayout) =>
  !!a &&
  a.side === b.side &&
  a.align === b.align &&
  a.flipped === b.flipped &&
  a.shifted === b.shifted &&
  a.arrow === b.arrow;

/**
 * Places a floating panel next to its anchor with the shared engine
 * (`placeFloating` in @orvain/utils) and keeps it there on scroll, resize and
 * size changes. Returns the last layout; the component re-renders only when
 * the resolved side, alignment, shift or arrow changes, so placement-dependent
 * classes can follow a flip.
 */
export function useFloating({
  open,
  anchor,
  floating,
  topLayer = true,
  measure,
  updateOn,
  ...placement
}: UseFloatingOptions): FloatingLayout | null {
  const [layout, setLayout] = useState<FloatingLayout | null>(null);
  const latest = useRef({ anchor, placement, measure });
  latest.current = { anchor, placement, measure };
  // Re-run when an option changes, not when a new options object is passed.
  const key = JSON.stringify([placement, updateOn]);

  useIsomorphicLayoutEffect(() => {
    const el = floating.current;
    const resolve = () => {
      const a = latest.current.anchor;
      return typeof a === 'function' ? a() : a.current;
    };
    const target = resolve();
    if (!open || !el || !target) return undefined;
    if (topLayer) showInTopLayer(el);
    const stop = autoUpdate(target, el, () => {
      const current = resolve();
      if (!current) return;
      const { placement: options, measure: read } = latest.current;
      const next = placeFloating(current, el, read ? { ...options, ...read(el) } : options);
      setLayout((prev) => (sameLayout(prev, next) ? prev : next));
    });
    return () => {
      stop();
      if (topLayer) hideFromTopLayer(el);
    };
    // `key` stands in for the placement options (read through `latest`) and `updateOn`.
  }, [open, floating, topLayer, key]);

  return layout;
}
