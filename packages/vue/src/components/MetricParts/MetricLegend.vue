<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import type { ChartPaint } from '@orvain/utils';
import LegendItem from '../LegendItem/LegendItem.vue';
import type { LegendMarkerType } from '../LegendMarker/LegendMarker.vue';
import NarrowDash from '../NarrowDash/NarrowDash.vue';
import type { MetricAccent, MetricLegendGrey, MetricLegendProps, MetricLegendTexture } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineProps<MetricLegendProps>();
const emit = defineEmits<{ (e: 'toggle', key: string): void }>();
const inst = getCurrentInstance();
// Rows are buttons only when the parent listens (read on every render, so a listener added later counts).
const listens = () => !!inst?.vnode.props?.onToggle;
const TONE_PAINT: Record<MetricAccent | MetricLegendGrey | 'neutral', ChartPaint> = {
  blue: 'var(--orvain-chart-canvas-series-blue)',
  purple: 'var(--orvain-chart-canvas-series-purple)',
  orange: 'var(--orvain-chart-canvas-series-orange)',
  green: 'var(--orvain-chart-canvas-series-green)',
  red: 'var(--orvain-chart-canvas-series-red)',
  n1: 'var(--orvain-chart-canvas-neutral-1)',
  n2: 'var(--orvain-chart-canvas-neutral-2)',
  n3: 'var(--orvain-chart-canvas-neutral-3)',
  n4: 'var(--orvain-chart-canvas-neutral-4)',
  neutral: 'var(--orvain-chart-canvas-texture-strong)',
};
const TEXTURE_MARKER: Record<MetricLegendTexture, LegendMarkerType> = {
  dot: 'flat-dot',
  hatch: 'flat-hatch',
  tick: 'flat-tick',
  dash: 'flat-dash',
};
</script>

<template>
  <ul :class="[styles.legend, inline && styles.legendInline]">
    <li v-for="it in items" :key="it.key">
      <LegendItem
        size="xs"
        layout="row"
        :value="it.value"
        :share="inline ? undefined : (it.share ?? '')"
        :marker="TEXTURE_MARKER[it.texture ?? 'dot']"
        :color="TONE_PAINT[it.tone ?? 'neutral']"
        :pressed="listens() ? !hidden?.has(it.key) : undefined"
        @pressed-change="emit('toggle', it.key)"
      >
        <template #label><NarrowDash :text="it.label" /></template>
      </LegendItem>
    </li>
  </ul>
</template>
