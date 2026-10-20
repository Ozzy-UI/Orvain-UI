import { onBeforeUnmount, ref } from 'vue';
import { dismissWithExit } from './exitAnimation';

/**
 * A dismiss control (×) that fades and collapses its surface before calling
 * `onDismiss`, so the parent removes something that is already gone. Bind
 * `el` as the surface's template ref.
 */
export function useDismissWithExit(onDismiss: () => (() => void) | undefined) {
  const el = ref<HTMLElement | null>(null);
  let cancel: (() => void) | null = null;

  onBeforeUnmount(() => cancel?.());

  function dismiss() {
    const node = el.value;
    if (!node) {
      onDismiss()?.();
      return;
    }
    if (cancel) return;
    cancel = dismissWithExit(node, () => {
      cancel = null;
      onDismiss()?.();
    });
  }

  return { el, dismiss };
}
