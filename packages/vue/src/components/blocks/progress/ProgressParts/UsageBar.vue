<script setup lang="ts">
import { computed } from 'vue';
import { usageBar, type UsageTargetMeter } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { useProgressText } from './useProgressText';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';

/** The meter bar (a ProgressBar meter): used, what is past the target, the target line with its label, and the projection's ghost. Internal to the usage blocks. */
const props = withDefaults(
  defineProps<{
    meter: UsageTargetMeter;
    goal: number;
    tag?: boolean;
    /** Where the meter will land: drawn as the bar's ghost, after the used part. */
    ghost?: number;
    /** The used part grows in when the bar first shows. */
    grow?: boolean;
  }>(),
  { tag: true, ghost: undefined, grow: false },
);
const t = useProgressText();
const b = computed(() => usageBar(t, props.meter, props.goal));
const parts = computed(() => [
  { value: b.value.over ? props.goal : props.meter.used },
  { value: b.value.over ? props.meter.used - props.goal : 0, color: 'var(--p-warn-solid)' as const },
]);
</script>

<template>
  <ProgressBar
    dir="ltr"
    :class="styles.usageBar"
    role="meter"
    :aria-label="t('data.progress.usage.used', { name: meter.title })"
    track-style="striped"
    :value="meter.used"
    :max="meter.total"
    :format-value="() => b.valueText"
    :values="parts"
    :target="goal"
    :target-label="tag ? b.tagText : undefined"
    target-label-style="tag"
    :ghost="ghost"
    :grow="grow"
  />
</template>
