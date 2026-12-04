<script setup lang="ts">
import type { IconDefinition } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';

/** A progress block glyph, at the blocks' 1.6 stroke. Its colour comes from the block's stylesheet. */
withDefaults(defineProps<{ glyph: IconDefinition; size?: number; strokeWidth?: number }>(), { size: 16, strokeWidth: 1.6 });
</script>

<template>
  <IconBase :icon="glyph" :size="size" :stroke-width="strokeWidth" :color="null" />
</template>
