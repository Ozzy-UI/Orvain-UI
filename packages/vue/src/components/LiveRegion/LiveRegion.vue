<script setup lang="ts">
import VisuallyHidden from '../VisuallyHidden/VisuallyHidden.vue';

/**
 * LiveRegion — visually hidden text that a screen reader reads out when it
 * changes ("Slide 3 of 8", "Saved to your list"). Keep it mounted and change
 * `message`; a region added together with its text is often not read.
 *
 * @deprecated Use `<VisuallyHidden live>` (`live="assertive"` to interrupt).
 * LiveRegion draws the same `div` with `aria-live` and no role unless one is
 * passed.
 */
export interface LiveRegionProps {
  /** What a screen reader reads out when it changes. */
  message: string;
  /** `polite` waits for a pause, `assertive` interrupts. Default `polite`. */
  politeness?: 'polite' | 'assertive' | undefined;
}

withDefaults(defineProps<LiveRegionProps>(), { politeness: 'polite' });
</script>

<template>
  <VisuallyHidden as="div" :live="politeness" :role="null">{{ message }}</VisuallyHidden>
</template>
