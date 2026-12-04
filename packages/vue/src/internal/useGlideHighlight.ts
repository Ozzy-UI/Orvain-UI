import { watchPostEffect, type Ref } from 'vue';
import { attachGlideHighlight, type GlideHighlightOptions } from '@orvain/utils';
import glide from '@orvain/styles/internal/GlideHighlight.module.css';

/** Class for the host of a gliding highlight (adds the stacking context the layer needs). */
export const glideHostClass = glide.host;
/** Class of the decorative layer element: `<span ref="layer" :class="glideLayerClass" aria-hidden="true" />`. */
export const glideLayerClass = glide.layer;

/**
 * Opt-in gliding highlight for a menu or tab row: one layer moves to the hovered / focused row
 * (and, with `rest`, rests on the selected one). Render the layer span as the first child of the
 * host and add {@link glideHostClass} to the host. Does nothing while `enabled` is false.
 */
export function useGlideHighlight(
  host: Ref<HTMLElement | null>,
  layer: Ref<HTMLElement | null>,
  enabled: () => boolean,
  options: GlideHighlightOptions,
) {
  watchPostEffect((onCleanup) => {
    const h = host.value;
    const l = layer.value;
    if (!enabled() || !h || !l) return;
    onCleanup(attachGlideHighlight(h, l, options));
  });
}
