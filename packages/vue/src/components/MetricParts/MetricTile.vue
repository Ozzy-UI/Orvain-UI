<script setup lang="ts">
import Text from '../Text/Text.vue';
import IconTile from '../IconTile/IconTile.vue';
import MetricShell from './MetricShell.vue';
import type { MetricTileProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

withDefaults(defineProps<MetricTileProps>(), { framed: true });
defineSlots<{
  /** The figure (a `MetricValue`). */
  value?(): unknown;
  /** What it compares with (a `MetricComparison`). */
  comparison?(): unknown;
  /** A small chart under the figure. */
  chart?(): unknown;
}>();
</script>

<template>
  <MetricShell v-if="framed" slim :title="title" :icon="icon" :heading-level="headingLevel">
    <slot name="value" />
    <slot name="comparison" />
    <div v-if="$slots.chart" :class="styles.tileChart"><slot name="chart" /></div>
  </MetricShell>
  <div v-else role="group" :aria-label="title" :class="[styles.tile, styles.tileBare]">
    <span :class="styles.tileLabel">
      <IconTile v-if="icon" :icon="icon" appearance="soft" :size="24" :icon-size="16" intent="brand" />
      <Text as="span" :size="12" tone="mutedOnFill" truncate>{{ title }}</Text>
    </span>
    <slot name="value" />
    <slot name="comparison" />
    <div v-if="$slots.chart" :class="styles.tileChart"><slot name="chart" /></div>
  </div>
</template>
