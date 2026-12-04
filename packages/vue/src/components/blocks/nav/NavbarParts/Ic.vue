<script setup lang="ts">
import IconBase from '../../../Icon/IconBase.vue';
import { NAV_ICONS } from './icons';

/** A navbar glyph at the blocks' 1.6 stroke. */
withDefaults(defineProps<{ n: string | undefined; size?: number }>(), { size: 16 });
</script>

<template>
  <IconBase :icon="n ? NAV_ICONS[n] : undefined" :size="size" :stroke-width="1.6" />
</template>
