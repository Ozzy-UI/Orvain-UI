<script setup lang="ts">
import IconTile from '../IconTile/IconTile.vue';
import type { IconTileIconSize, IconTileIntent, IconTileShape } from '../IconTile/IconTile.vue';
import { computed } from 'vue';
import { trendIntent } from '@orvain/utils';
import { TREND_DIRECTION_ICONS, type TrendIconDirection, type TrendIconType } from './icons';

/** Glyph box: `sm` 16px (the set's size), `md` 20px (as used in Chart Key Value v8). */
export type TrendIconSize = 'sm' | 'md';

export interface TrendIconProps {
  /** Where it went: `up` (trade-up), `down` (trade-down) or `flat` (minus). With no `direction` and no `type` the glyph is trade-up in neutral. */
  direction?: TrendIconDirection;
  /** Lower is better (latency, churn, cost): swaps the success and error colours of `direction`. */
  invert?: boolean;
  /** Figma "Type". `trade-up` and `trade-down` pick the glyph; `auto-conversations` and `trending-up-down` are deprecated and draw trade-up. Prefer `direction`. */
  type?: TrendIconType;
  /** Glyph colour, IconTile intents. Default: from `direction` (up success, down error, flat neutral; `invert` swaps), neutral without one. An explicit `intent` wins. */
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

const props = withDefaults(defineProps<TrendIconProps>(), {
  direction: undefined,
  invert: false,
  type: undefined,
  intent: undefined,
  size: 'sm',
  iconSize: undefined,
  shape: undefined,
  label: undefined,
});

const dir = computed<TrendIconDirection>(() => props.direction ?? (props.type === 'trade-down' ? 'down' : 'up'));
const tone = computed(() => props.intent ?? (props.direction ? trendIntent(props.direction, props.invert) : 'neutral'));

defineSlots<{
  /** Replaces the glyph; mirrors React `children` (forwarded to `<IconTile>`). */
  default?(): unknown;
}>();
</script>

<template>
  <IconTile
    appearance="bare"
    :icon="TREND_DIRECTION_ICONS[dir]"
    :intent="tone"
    size="sm"
    :icon-size="iconSize ?? (size === 'md' ? 20 : 16)"
    :shape="shape"
    :label="label"
  >
    <template v-if="$slots.default" #default><slot /></template>
  </IconTile>
</template>
