<script setup lang="ts">
import { computed, onMounted, onUpdated, ref } from 'vue';
import { usageBar, usageTagLeft, type UsageTargetMeter } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { useElementWidth } from './useElementWidth';
import { useProgressText } from './useProgressText';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';

/** The meter bar (a ProgressBar meter): used, what is past the target, the target line and its tag. The slot draws first (the projection's ghost). Internal to the usage blocks. */
const props = withDefaults(defineProps<{ meter: UsageTargetMeter; goal: number; tag?: boolean }>(), { tag: true });
defineSlots<{ default?: () => unknown }>();
const t = useProgressText();
const barRef = ref<{ $el: HTMLElement } | null>(null);
const bar = computed(() => barRef.value?.$el ?? null);
const tagEl = ref<HTMLElement | null>(null);
const barWidth = useElementWidth(bar);
const tagWidth = ref(0);
const measure = () => {
  tagWidth.value = tagEl.value?.offsetWidth ?? 0;
};
onMounted(measure);
onUpdated(measure);
const b = computed(() => usageBar(t, props.meter, props.goal));
const parts = computed(() => [
  { value: b.value.over ? props.goal : props.meter.used, className: styles.usageUsed },
  { value: b.value.over ? props.meter.used - props.goal : 0, color: 'var(--p-warn-solid)' as const },
]);
</script>

<template>
  <ProgressBar
    ref="barRef"
    dir="ltr"
    :class="styles.usageBar"
    role="meter"
    :aria-label="t('data.progress.usage.used', { name: meter.title })"
    :value="meter.used"
    :max="meter.total"
    :format-value="() => b.valueText"
    :values="parts"
    :target="goal"
  >
    <slot />
    <span v-if="tag" ref="tagEl" :class="styles.ttag" :style="{ transform: `translateX(${usageTagLeft(b.targetAt / 100, barWidth, tagWidth)}px)` }">{{ b.tagText }}</span>
  </ProgressBar>
</template>
