import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { flyFrom, placePane, reducedMotion, spotOf, watchPane } from '@orvain/utils';

/** A pane that slides under the checked child of its box. */
export function usePane(value: () => string) {
  const box = ref<HTMLElement | null>(null);
  const pane = ref<HTMLElement | null>(null);
  let stop: (() => void) | undefined;
  onMounted(() => (stop = watchPane(box.value, pane.value)));
  onBeforeUnmount(() => stop?.());
  watch(value, () => nextTick(() => placePane(box.value, pane.value, reducedMotion())));
  return { box, pane };
}

/**
 * A tag that flies from the row it was in to the row it is in now: give the same `memo` to the tag of every row,
 * and `root` (an ancestor) to measure against. Bind `el` as the tag's ref.
 */
export function useFlight(memo: { current: { x: number; y: number } | null }, root: () => HTMLElement | null) {
  const el = ref<HTMLElement | null>(null);
  onMounted(() => {
    const node = el.value;
    const box = root();
    if (!node || !box) return;
    if (memo.current) flyFrom(node, memo.current, box, reducedMotion());
    memo.current = spotOf(node, box);
  });
  return el as Ref<HTMLElement | null>;
}
