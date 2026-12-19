<script setup lang="ts">
import type { DDGlyph, DDTone } from '@orvain/utils';
import IconTile, { type IconTileIntent } from '../../../IconTile/IconTile.vue';
import Gl from './Gl.vue';

/** A solid-hue square with a white glyph: IconTile `tone` at 32px. */
defineProps<{ tone: DDTone; glyph: DDGlyph }>();
/** A square's tone as an IconTile intent; `quiet` is the soft neutral plate, the rest are tone squares. */
const TONE: Record<Exclude<DDTone, 'quiet'>, IconTileIntent> = {
  ink: 'neutral',
  blue: 'brand',
  violet: 'purple',
  green: 'success',
  orange: 'warning',
};
</script>

<template>
  <IconTile
    :appearance="tone === 'quiet' ? 'soft' : 'tone'"
    :intent="tone === 'quiet' ? 'neutral' : TONE[tone]"
    :size="32"
    :icon-size="16"
  ><Gl :name="glyph" /></IconTile>
</template>
