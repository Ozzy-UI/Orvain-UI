import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

/** A number that follows `value` at most once per `ms` (always at once for 0 and 100), so a rolling percent settles instead of spinning on every step. */
export function useThrottledNumber(getValue: () => number, ms = 280): Ref<number> {
  const shown = ref(getValue());
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(getValue, (value) => {
    if (value <= 0 || value >= 100) {
      clearTimeout(timer);
      timer = undefined;
      last = performance.now();
      shown.value = value;
      return;
    }
    if (timer) return;
    timer = setTimeout(
      () => {
        timer = undefined;
        last = performance.now();
        shown.value = getValue();
      },
      Math.max(0, ms - (performance.now() - last)),
    );
  });
  onBeforeUnmount(() => clearTimeout(timer));
  return shown;
}
