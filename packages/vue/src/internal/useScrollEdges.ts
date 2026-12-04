import { shallowRef, watchPostEffect, type Ref } from 'vue';
import { scrollEdges, watchScroll, type ScrollAxis, type ScrollEdges } from '@orvain/utils';

const NONE: ScrollEdges = { start: false, end: false };

/**
 * Which edges of the element in `el` have content scrolled out of view, kept
 * current as it scrolls, resizes or its children change. Off (both false)
 * while `live()` is false.
 */
export function useScrollEdges(el: Ref<HTMLElement | null>, axis: () => ScrollAxis, live: () => boolean = () => true): Ref<ScrollEdges> {
  const edges = shallowRef<ScrollEdges>(NONE);
  // The last value written, kept outside the ref so the effect does not track it.
  let last = NONE;
  const set = (next: ScrollEdges) => {
    if (next.start === last.start && next.end === last.end) return;
    last = next;
    edges.value = next;
  };
  watchPostEffect((onCleanup) => {
    const node = el.value;
    const dir = axis();
    if (!live() || !node) {
      set(NONE);
      return;
    }
    onCleanup(
      watchScroll(node, () => set(scrollEdges(node, dir))),
    );
  });
  return edges;
}
