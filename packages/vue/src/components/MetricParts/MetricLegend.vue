<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import type { ChartPaint } from '@orvain/utils';
import LegendItem from '../LegendItem/LegendItem.vue';
import type { LegendMarkerType } from '../LegendMarker/LegendMarker.vue';
import NarrowDash from '../NarrowDash/NarrowDash.vue';
import type { MetricAccent, MetricLegendItem, MetricLegendProps, MetricLegendTexture } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineProps<MetricLegendProps>();
const emit = defineEmits<{ (e: 'toggle', key: string): void }>();
const inst = getCurrentInstance();
// Rows are buttons only when the parent listens (read on every render, so a listener added later counts).
const listens = () => !!inst?.vnode.props?.onToggle;
const TONE_PAINT: Record<MetricAccent | 'neutral', ChartPaint> = {
  blue: 'var(--orvain-chart-canvas-series-blue)',
  purple: 'var(--orvain-chart-canvas-series-purple)',
  orange: 'var(--orvain-chart-canvas-series-orange)',
  green: 'var(--orvain-chart-canvas-series-green)',
  red: 'var(--orvain-chart-canvas-series-red)',
  neutral: 'var(--orvain-chart-canvas-texture-strong)',
};
const TEXTURE_MARKER: Record<MetricLegendTexture, LegendMarkerType> = {
  dot: 'flat-dot',
  solid: 'flat-box',
  hatch: 'flat-hatch',
  tick: 'flat-tick',
  dots: 'flat-dots',
  dash: 'flat-dash',
};
/** A grey key: the ink colour at the item's `shade`, handed to the marker as a paint. */
const shaded = (it: MetricLegendItem) => (it.texture ?? 'dot') === 'dot' && it.shade != null;
const shadeStyle = (it: MetricLegendItem) =>
  shaded(it) ? { '--metric-legend-shade': `color-mix(in srgb, var(--orvain-color-content-primary) ${Math.round(it.shade! * 100)}%, transparent)` } : undefined;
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
        :color="shaded(it) ? 'var(--metric-legend-shade)' : TONE_PAINT[it.tone ?? 'neutral']"
        :style="shadeStyle(it)"
        :pressed="listens() ? !hidden?.has(it.key) : undefined"
        @pressed-change="emit('toggle', it.key)"
      >
        <template #label><NarrowDash :text="it.label" /></template>
      </LegendItem>
    </li>
  </ul>
</template>
