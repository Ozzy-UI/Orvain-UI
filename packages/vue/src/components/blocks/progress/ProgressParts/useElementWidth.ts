import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';

/** The width of an element, kept current while it resizes (0 before it is measured). */
export function useElementWidth(target: Ref<HTMLElement | null | undefined>): Ref<number> {
  const width = ref(0);
  let ro: ResizeObserver | undefined;
  onMounted(() => {
    const el = target.value;
    if (!el) return;
    const measure = () => {
      width.value = el.clientWidth;
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    ro = new ResizeObserver(measure);
    ro.observe(el);
  });
  onBeforeUnmount(() => ro?.disconnect());
  return width;
}
