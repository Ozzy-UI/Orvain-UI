<script setup lang="ts">
import Gl from '../AlertParts/Gl.vue';
import styles from '@orvain/styles/components/blocks/alerts/ToastBlocks/ToastBlocks.module.css';

/** A glyph at the toast blocks' default size class. */
withDefaults(defineProps<{ n: string; size?: number }>(), { size: 24 });
</script>

<template>
  <Gl :n="n" :size="size" :class="styles.ico" />
</template>
