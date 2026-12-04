<script setup lang="ts">
import type { DDGlyph, DDTone } from '@orvain/utils';
import IconTile, { type IconTileIntent } from '../../../IconTile/IconTile.vue';
import Gl from './Gl.vue';

/** A solid-hue square with a white glyph: IconTile `flat` at 32px. */
defineProps<{ tone: DDTone; glyph: DDGlyph }>();
/** A square's tone as an IconTile intent (the flat look). */
const TONE: Record<DDTone, IconTileIntent> = {
  ink: 'black',
  blue: 'brand',
  violet: 'purple',
  green: 'green',
  orange: 'orange',
  quiet: 'neutral',
};
</script>

<template>
  <IconTile appearance="flat" :intent="TONE[tone]" :size="32" :icon-size="16"><Gl :name="glyph" /></IconTile>
</template>
