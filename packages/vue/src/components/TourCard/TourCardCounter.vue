<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** "STEP 02 / 04": the step word, the current number in ink (the `value` slot takes a rolling number) and the total. */
export interface TourCardCounterProps {
  /** The word before the number ("Step"). */
  label: string;
  /** The current number ("02"); or use the `value` slot. */
  value?: string | undefined;
  /** What follows it ("/ 04"). */
  of: string;
}
withDefaults(defineProps<TourCardCounterProps>(), { value: undefined });
defineSlots<{ value?(): unknown }>();
</script>

<template>
  <span :class="styles.eyebrow"
    >{{ label }}<span :class="styles.count"><slot name="value">{{ value }}</slot></span
    ><span :class="styles.of">{{ of }}</span></span
  >
</template>
