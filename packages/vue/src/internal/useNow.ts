import { computed, onMounted, shallowRef, type ComputedRef } from 'vue';

/**
 * Noon (local) on today's UTC calendar date. The server and the hydrating
 * client derive the same calendar day from it regardless of their time zones,
 * so markup that depends on "today" matches during hydration.
 */
function hydrationSafeToday(): Date {
  const utc = new Date();
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
}

/**
 * Resolves "now" without reading the clock during server rendering or
 * hydration: the clock is read once mounted. Until then `now` is a
 * hydration-safe stand-in for today and `live` is false, so callers can hold
 * back anything that depends on the time of day. A `now` prop always wins and
 * is treated as live.
 */
export function useNow(nowProp: () => Date | undefined = () => undefined): { now: ComputedRef<Date>; live: ComputedRef<boolean> } {
  const clock = shallowRef<Date | null>(null);
  const fallback = hydrationSafeToday();
  onMounted(() => {
    clock.value = new Date();
  });
  return {
    now: computed(() => nowProp() ?? clock.value ?? fallback),
    live: computed(() => nowProp() !== undefined || clock.value !== null),
  };
}
