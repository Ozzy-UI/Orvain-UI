import { computed, onMounted, shallowRef, type ComputedRef } from 'vue';

/**
 * False on the server and until the component is mounted (so through
 * hydration), true from then on. Gate anything the server can't render, such
 * as a `<Teleport to="body">` or setup work that touches `window`/`document`,
 * so the hydrated markup matches the server's and the extra content appears
 * right after.
 */
export function useIsClient(): ComputedRef<boolean> {
  const mounted = shallowRef(false);
  onMounted(() => {
    mounted.value = true;
  });
  return computed(() => mounted.value);
}
