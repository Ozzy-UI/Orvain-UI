<script setup lang="ts">
import IconTile from '../IconTile/IconTile.vue';
import type { IconTileIconSize, IconTileIntent, IconTileShape } from '../IconTile/IconTile.vue';
import { CHART_STAT_PROGRESS_ICONS, type TrendIconType } from './icons';

/** Glyph box: `sm` 16px (the set's size), `md` 20px (as used in Chart Key Value v8). */
export type TrendIconSize = 'sm' | 'md';

export interface TrendIconProps {
  /** Figma "Type" (default `auto-conversations`). */
  type?: TrendIconType;
  /** Glyph colour, IconTile intents (default `neutral`). */
  intent?: IconTileIntent;
  /** Default `sm` (16px). */
  size?: TrendIconSize;
  /** Glyph slot override in px — forwarded to the inner `<IconTile>`. */
  iconSize?: IconTileIconSize;
  /** Tile shape — forwarded to the inner `<IconTile>` (no surface is drawn by default). */
  shape?: IconTileShape;
  /** Accessible name. Without it the glyph is decorative (`aria-hidden`). */
  label?: string;
}

withDefaults(defineProps<TrendIconProps>(), {
  type: 'auto-conversations',
  intent: 'neutral',
  size: 'sm',
  iconSize: undefined,
  shape: undefined,
  label: undefined,
});

defineSlots<{
  /** Replaces the glyph; mirrors React `children` (forwarded to `<IconTile>`). */
  default?(): unknown;
}>();
</script>

<template>
  <IconTile
    appearance="bare"
    :icon="CHART_STAT_PROGRESS_ICONS[type]"
    :intent="intent"
    :size="size"
    :icon-size="iconSize"
    :shape="shape"
    :label="label"
  >
    <template v-if="$slots.default" #default><slot /></template>
  </IconTile>
</template>
