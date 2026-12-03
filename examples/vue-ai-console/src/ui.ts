import { onMounted, onUnmounted, ref, type Ref } from 'vue';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True once the element has scrolled into view (and stays true). */
export function useInView(el: Ref<Element | null>) {
  const seen = ref(false);
  let io: IntersectionObserver | undefined;
  onMounted(() => {
    if (!el.value) return;
    io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          seen.value = true;
          io?.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el.value);
  });
  onUnmounted(() => io?.disconnect());
  return seen;
}
