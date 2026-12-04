<script setup lang="ts">
import { computed } from 'vue';
import FileTypeIcon from '../../../FileTypeIcon/FileTypeIcon.vue';

/** The shared FileTypeIcon at a size, with the radius the upload blocks draw at that size. Internal to the upload blocks. */
const props = withDefaults(defineProps<{ name: string; size?: number; radius?: number }>(), { size: 40, radius: undefined });
const RADIUS: Record<number, number> = { 16: 4, 20: 5, 24: 6, 28: 7, 32: 7, 36: 8, 38: 9, 40: 9, 44: 10, 54: 12, 56: 12, 60: 13 };
const radius = computed(() => props.radius ?? RADIUS[props.size] ?? Math.round(props.size * 0.22));
</script>

<template>
  <FileTypeIcon :type="props.name" :size="props.size" :radius="radius" style="display: block" />
</template>
