<script setup lang="ts">
import type { DDGlyph } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { DD_GLYPHS } from './icons';

/** A block-internal glyph (a definition, never a name string). */
defineProps<{ name: DDGlyph }>();
</script>

<template>
  <IconBase :icon="DD_GLYPHS[name]" :size="16" :stroke-width="1.6" />
</template>
