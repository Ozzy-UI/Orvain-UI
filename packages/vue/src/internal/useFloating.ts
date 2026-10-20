import { onScopeDispose, shallowRef, watch, type ShallowRef } from 'vue';
import {
  autoUpdate,
  hideFromTopLayer,
  placeFloating,
  showInTopLayer,
  type FloatingAnchor,
  type FloatingLayout,
  type PlaceFloatingOptions,
} from '@orvain/utils';
import styles from '@orvain/styles/internal/Floating.module.css';

/** Add to the panel's class: the shared fixed-position / top-layer base. */
export const floatingClass = styles.floating;

type Target = Element | FloatingAnchor | { $el?: unknown } | null | undefined;

const toAnchor = (target: Target): FloatingAnchor | null => {
  if (!target) return null;
  if (target instanceof Element) return target;
  if ('getBoundingClientRect' in target) return target as FloatingAnchor;
  const el = (target as { $el?: unknown }).$el;
  return el instanceof Element ? el : null;
};
const toElement = (target: Target): HTMLElement | null => {
  const a = toAnchor(target);
  return a instanceof HTMLElement ? a : null;
};

export interface UseFloatingOptions {
  /** Place the panel while true. Pass `usePresence`'s `present` so it keeps
   *  its place (and the top layer) during the exit animation. */
  open: () => boolean;
  /** The element, component or virtual point the panel hangs from. */
  anchor: () => Target;
  /** The panel (element or component). */
  floating: () => Target;
  /** Placement options; read reactively. */
  options?: () => PlaceFloatingOptions;
  /** Promote the panel to the top layer. Default true. */
  topLayer?: boolean;
  /** Options read from the mounted panel on every update (e.g. tail sizes
   *  from its CSS custom properties); merged over the others. */
  measure?: (floating: HTMLElement) => PlaceFloatingOptions;
  /** Re-place when this value changes (e.g. the row a submenu hangs from). */
  updateOn?: () => unknown;
}

/**
 * Places a floating panel next to its anchor with the shared engine
 * (`placeFloating` in @orvain/utils) and keeps it there on scroll, resize and
 * size changes. `layout` holds the last result; it changes only when the
 * resolved side, alignment, shift or arrow does, so placement-dependent
 * classes can follow a flip.
 */
export function useFloating({
  open,
  anchor,
  floating,
  options = () => ({}),
  topLayer = true,
  measure,
  updateOn = () => null,
}: UseFloatingOptions): { layout: ShallowRef<FloatingLayout | null> } {
  const layout = shallowRef<FloatingLayout | null>(null);
  let stop: (() => void) | null = null;

  const teardown = () => {
    stop?.();
    stop = null;
  };

  watch(
    () => [open(), toElement(floating()), toAnchor(anchor()), JSON.stringify([options(), updateOn()])] as const,
    ([isOpen, el, target]) => {
      teardown();
      if (!isOpen || !el || !target) return;
      if (topLayer) showInTopLayer(el);
      const cancel = autoUpdate(target, el, () => {
        const current = toAnchor(anchor()) ?? target;
        const next = placeFloating(current, el, measure ? { ...options(), ...measure(el) } : options());
        const prev = layout.value;
        if (
          !prev ||
          prev.side !== next.side ||
          prev.align !== next.align ||
          prev.flipped !== next.flipped ||
          prev.shifted !== next.shifted ||
          prev.arrow !== next.arrow
        )
          layout.value = next;
      });
      stop = () => {
        cancel();
        if (topLayer) hideFromTopLayer(el);
      };
    },
    { flush: 'post', immediate: true },
  );
  onScopeDispose(teardown);

  return { layout };
}
