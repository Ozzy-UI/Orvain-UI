<script setup lang="ts">
import { computed } from 'vue';
import IconTile from '../IconTile/IconTile.vue';
import type { IconTileIntent } from '../IconTile/IconTile.vue';
import type { MetricAccent, MetricShellProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineSlots<{ default?(): unknown; period?(): unknown; footer?(): unknown }>();
const props = withDefaults(defineProps<MetricShellProps>(), { headingLevel: 3, accent: 'blue', slim: false, busy: false });
const accentClass: Record<MetricAccent, string | undefined> = {
  blue: styles.accentBlue,
  purple: styles.accentPurple,
  orange: styles.accentOrange,
  green: styles.accentGreen,
  red: styles.accentRed,
};
/** The header icon is a soft round IconTile in the palette nearest the card's accent. */
const TILE_INTENT: Record<MetricAccent, IconTileIntent> = { blue: 'brand', purple: 'purple', orange: 'orange', green: 'success', red: 'error' };
const heading = computed(() => `h${props.headingLevel}`);
</script>

<template>
  <article :class="[styles.shell, accentClass[accent], slim && styles.slim]" :aria-busy="busy || undefined">
    <div :class="styles.header">
      <div :class="styles.headerStart">
        <IconTile v-if="icon" :icon="icon" appearance="soft" :size="24" :icon-size="16" :intent="TILE_INTENT[accent]" />
        <component :is="heading" :class="styles.title">{{ title }}</component>
      </div>
      <slot name="period" />
    </div>
    <slot />
    <slot name="footer" />
  </article>
</template>
