import { computed, onBeforeUnmount, ref, watch, type ComputedRef, type Ref } from 'vue';
import { startExit } from './exitAnimation';

type Target = HTMLElement | { $el?: unknown } | null | undefined;

const toElement = (target: Target): HTMLElement | null => {
  if (!target) return null;
  if (target instanceof HTMLElement) return target;
  const el = (target as { $el?: unknown }).$el;
  return el instanceof HTMLElement ? el : null;
};

/**
 * Keeps a conditionally rendered surface (menu, popover, tooltip) mounted after
 * `open` turns false until its `[data-closing]` exit animation ends.
 *
 * Render the surface with `v-if="present"` and bind `el` as its template ref.
 * A re-open mid-exit cancels the exit and keeps the same node; under reduced
 * motion the surface unmounts at once.
 */
export function usePresence(
  open: () => boolean,
  el: Ref<Target> = ref(null),
): { present: ComputedRef<boolean>; el: Ref<Target> } {
  const exiting = ref(false);
  let cancel: (() => void) | null = null;

  // Sync flush: the node is still in the DOM when `open` flips, so the exit can
  // start before the render that would have removed it.
  watch(
    open,
    (now, was) => {
      cancel?.();
      cancel = null;
      if (now) {
        exiting.value = false;
        return;
      }
      const node = was ? toElement(el.value) : null;
      if (!node) return;
      exiting.value = true;
      cancel = startExit(node, (undo) => {
        cancel = null;
        exiting.value = false;
        // Vue renders the change in a microtask, before the next paint.
        undo();
      });
    },
    { flush: 'sync' },
  );
  onBeforeUnmount(() => cancel?.());

  return { present: computed(() => open() || exiting.value), el };
}
