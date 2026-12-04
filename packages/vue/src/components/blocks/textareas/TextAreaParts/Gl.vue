<script setup lang="ts">
import type { TaGlyph } from '@orvain/utils';
import { taGlyphs } from './glyphs';
import IconBase from '../../../Icon/IconBase.vue';

/** A glyph of the text-area blocks (drawn from the icon set). */
withDefaults(defineProps<{ n: TaGlyph; size?: number }>(), { size: 16 });
</script>

<template>
  <IconBase :icon="taGlyphs[n]" :size="size" :stroke-width="1.6" />
</template>
