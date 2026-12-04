<script setup lang="ts">
import { computed } from 'vue';
import styles from '@orvain/styles/components/VisuallyHidden/VisuallyHidden.module.css';

/**
 * VisuallyHidden — text that a screen reader reads but the page does not show:
 * the name of a dots-only button ("Sending request"), the sentence behind a
 * drawn route or a label before a figure. It never moves the layout. With
 * `live` it is a live region and is read out when its text changes ("Slide 3
 * of 8", "Saved to your list"): keep it mounted and change its text, since a
 * region added together with its text is often not read. A class and other
 * attributes land on the element.
 */
export interface VisuallyHiddenProps {
  /**
   * Make it a live region: a screen reader reads its text out when it
   * changes. `polite` (or `true`) waits for a pause, `assertive` interrupts.
   * A live region is a `div` with `role="status"` (`role="alert"` when
   * assertive) unless `as` or `role` say otherwise. Default off.
   */
  live?: boolean | 'polite' | 'assertive' | undefined;
  /** The tag to draw. Default `span`, or `div` when `live`. */
  as?: string | undefined;
  /**
   * The ARIA role. Left out, a live region takes `status` / `alert`; `null`
   * draws no role at all (a bare `aria-live` region).
   */
  role?: string | null | undefined;
}

const props = withDefaults(defineProps<VisuallyHiddenProps>(), { live: false, as: undefined, role: undefined });

defineSlots<{
  /** The words only a screen reader gets. */
  default?(): unknown;
}>();

const politeness = computed(() => (props.live === true ? 'polite' : props.live || undefined));
const tag = computed(() => props.as ?? (politeness.value ? 'div' : 'span'));
const resolvedRole = computed(() => {
  if (props.role === null) return undefined;
  if (props.role !== undefined) return props.role;
  if (!politeness.value) return undefined;
  return politeness.value === 'assertive' ? 'alert' : 'status';
});
</script>

<template>
  <component :is="tag" :class="styles.root" :role="resolvedRole" :aria-live="politeness"><slot /></component>
</template>
