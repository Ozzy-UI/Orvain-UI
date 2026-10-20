import { computed, useAttrs } from 'vue';

/**
 * The accessible-name override is the native `aria-label` attribute in both
 * frameworks (React reads it from HTMLAttributes). Vue components never
 * declare it as a prop; they read it from the fallthrough attrs.
 *
 * - `ariaLabel` is the passed `aria-label`, else `fallback()` (a component
 *   default such as 'Pagination'). `useAttrs()` is tracked, so it updates.
 * - `restAttrs()` is every other attr. A component whose labelled element is
 *   not its root declares `defineOptions({ inheritAttrs: false })` and binds
 *   `v-bind="restAttrs()"` on the root, so the name lands only where it
 *   belongs. A plain function, not a computed: added or removed attr keys are
 *   not tracked by a computed, but the template re-runs this on every render.
 */
export function useAriaLabel(fallback?: () => string | undefined) {
  const attrs = useAttrs();
  const ariaLabel = computed(() => (attrs['aria-label'] as string | undefined) ?? fallback?.());
  const restAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== 'aria-label'));
  return { ariaLabel, restAttrs };
}
