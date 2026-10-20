import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue';
import { createFocusOut, onFormReset } from '@orvain/utils';

/**
 * Root handlers that emit `blur` once when focus leaves the whole widget, not
 * when it moves between the widget's own parts (see `createFocusOut`). Bind
 * them on the root with `v-on="focusOut"` (focusin / focusout / capturing
 * pointerdown). Same semantics as React's `useFocusOut`.
 */
export function useFocusOut(emitBlur: (event: FocusEvent) => void) {
  const tracker = createFocusOut(emitBlur);
  onBeforeUnmount(() => tracker.dispose());
  const rootOf = (event: Event) => (event.currentTarget instanceof Element ? event.currentTarget : null);
  return {
    focusin: (event: FocusEvent) => {
      const root = rootOf(event);
      if (root) tracker.focusIn(root);
    },
    focusout: (event: FocusEvent) => {
      const root = rootOf(event);
      if (root) tracker.focusOut(event, root);
    },
    pointerdownCapture: (event: PointerEvent) => {
      const root = rootOf(event);
      if (root) tracker.pointerDown(root);
    },
  };
}

/**
 * Calls `onReset` when the widget's form is reset (`form.reset()` or a
 * `type="reset"` button). Re-binds when the `form` prop changes. Components
 * pass a handler that restores the uncontrolled default.
 */
export function useFormReset(
  rootRef: Ref<Element | { $el?: unknown } | null | undefined>,
  formId: () => string | undefined,
  onReset: () => void,
) {
  let cleanup = () => {};
  const bind = () => {
    cleanup();
    const target = rootRef.value;
    const el = target instanceof Element ? target : (target?.$el as unknown);
    cleanup = el instanceof Element ? onFormReset(el, formId(), onReset) : () => {};
  };
  onMounted(bind);
  watch(formId, bind);
  onBeforeUnmount(() => cleanup());
}
