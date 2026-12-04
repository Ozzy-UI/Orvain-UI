<script setup lang="ts">
import { computed } from 'vue';
import { stepPips } from '@orvain/utils';
import SegmentedProgress from '../SegmentedProgress/SegmentedProgress.vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** Segmented progress: one pill per step, the done and current ones in ink; with `label`, the words after them. */
export interface TourCardProgressProps {
  /** The step on show, from 0. */
  current: number;
  total: number;
  /** Words after the segments ("2 of 4"). */
  label?: string | undefined;
  /** Draw the segments. Defaults to true; false shows the words only. */
  segments?: boolean | undefined;
}
const props = withDefaults(defineProps<TourCardProgressProps>(), { label: undefined, segments: true });
const pips = computed(() => stepPips(props.current, props.total));
</script>

<template>
  <span v-if="label != null" :class="styles.progress">
    <SegmentedProgress v-if="segments" appearance="pills" :segments="pips" :class="styles.segs" aria-hidden="true" />
    <span :class="styles.progressText">{{ label }}</span>
  </span>
  <SegmentedProgress v-else-if="segments" appearance="pills" :segments="pips" :class="styles.segs" aria-hidden="true" />
</template>
