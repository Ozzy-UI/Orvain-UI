import { useRef, type RefObject } from 'react';
import { attachGlideHighlight, type GlideHighlightOptions } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';
import glide from '@orvain/styles/internal/GlideHighlight.module.css';

/** Class for the host of a gliding highlight (adds the stacking context the layer needs). */
export const glideHostClass = glide.host;

/**
 * Opt-in gliding highlight for a menu or tab row: one layer moves to the hovered / focused row
 * (and, with `rest`, rests on the selected one). Render `<GlideLayer ref={layer} />` as the first
 * child of the host and add {@link glideHostClass} to it. Does nothing while `enabled` is false.
 */
export function useGlideHighlight(
  host: RefObject<HTMLElement | null>,
  enabled: boolean,
  options: GlideHighlightOptions,
  deps: readonly unknown[] = [],
) {
  const layer = useRef<HTMLSpanElement>(null);
  const { items, rest, skip } = options;
  useIsomorphicLayoutEffect(() => {
    const h = host.current;
    const l = layer.current;
    if (!enabled || !h || !l) return undefined;
    return attachGlideHighlight(h, l, { items, rest, skip });
  }, [enabled, host, items, rest, skip, ...deps]);
  return layer;
}

/** The gliding highlight layer (decorative). */
export function GlideLayer({ layerRef }: { layerRef: RefObject<HTMLSpanElement> }) {
  return <span ref={layerRef} className={glide.layer} aria-hidden="true" />;
}
