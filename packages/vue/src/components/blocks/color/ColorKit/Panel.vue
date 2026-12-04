<script setup lang="ts">
import ColorRoot from './ColorRoot.vue';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The outer panel every colour block sits in (radius 20, no stroke, a top highlight and a quiet lift). Internal. */
defineProps<{ width: number }>();
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <ColorRoot>
    <div :class="styles.panel" :style="{ '--ck-width': `${width}px` }">
      <slot />
    </div>
  </ColorRoot>
</template>
