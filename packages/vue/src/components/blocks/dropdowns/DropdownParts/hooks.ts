import { onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from 'vue';
import { observeNarrow, reducedMotionNow, type DDStore, motionMs } from '@orvain/utils';

/** Follows a controller's snapshot. */
export function useStore<S extends object>(store: DDStore<S>): Readonly<Ref<S>> {
  const state = shallowRef(store.getSnapshot()) as Ref<S>;
  let off: (() => void) | undefined;
  onMounted(() => {
    state.value = store.getSnapshot();
    off = store.subscribe(() => {
      state.value = store.getSnapshot();
    });
  });
  onBeforeUnmount(() => off?.());
  return state;
}

/** Keeps a panel mounted for its exit animation. */
export function usePresence(open: () => boolean, ms?: number) {
  const mounted = ref(open());
  const leaving = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(
    open,
    (o) => {
      if (timer) clearTimeout(timer);
      if (o) {
        mounted.value = true;
        leaving.value = false;
        return;
      }
      if (!mounted.value) return;
      if (reducedMotionNow()) {
        mounted.value = false;
        return;
      }
      leaving.value = true;
      timer = setTimeout(() => {
        mounted.value = false;
        leaving.value = false;
      }, ms ?? motionMs(undefined, 'exit'));
    },
    { flush: 'sync' },
  );
  onBeforeUnmount(() => timer && clearTimeout(timer));
  return { mounted, leaving };
}

/** True while the block is narrower than `max` (the panel becomes a bottom sheet). */
export function useNarrow(el: Ref<HTMLElement | null>, max = 560): Ref<boolean> {
  const narrow = ref(false);
  let off: (() => void) | undefined;
  onMounted(() => {
    if (el.value) off = observeNarrow(el.value, max, (n) => (narrow.value = n));
  });
  onBeforeUnmount(() => off?.());
  return narrow;
}

/** Calls `onDismiss` when a pointer or focus lands outside every element while `open`. */
export function useDismiss(
  open: () => boolean,
  els: Ref<HTMLElement | null>[],
  onDismiss: () => void,
) {
  const out = (e: Event) => {
    const t = e.target as Node | null;
    if (t && els.some((r) => r.value?.contains(t))) return;
    onDismiss();
  };
  const stop = watch(
    open,
    (o) => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('focusin', out);
      if (o) {
        document.addEventListener('pointerdown', out);
        document.addEventListener('focusin', out);
      }
    },
    { immediate: true },
  );
  onBeforeUnmount(() => {
    stop();
    document.removeEventListener('pointerdown', out);
    document.removeEventListener('focusin', out);
  });
}

/** Runs `fn` whenever a controller's "tick" counter moves (a focus request), once the panel is mounted. */
export function useTick(tick: () => number, mounted: () => boolean, fn: () => void) {
  let seen = tick();
  watch(
    () => [tick(), mounted()] as const,
    ([t, m]) => {
      if (seen === t || !m) return;
      seen = t;
      fn();
    },
    { flush: 'post' },
  );
}

/**
 * A block that opens in its demo state closes while it is narrow (it would be a
 * sheet) and opens again when it is wide, until the reader touches it. Call the
 * returned function on the root's pointer-down and key-down capture.
 */
export function useDemoOpen(
  defaultOpen: boolean,
  narrow: Ref<boolean>,
  open: () => void,
  close: () => void,
): () => void {
  let demo = defaultOpen;
  watch(narrow, (n) => {
    if (n) close();
    else if (demo) open();
  });
  return () => {
    demo = false;
  };
}
