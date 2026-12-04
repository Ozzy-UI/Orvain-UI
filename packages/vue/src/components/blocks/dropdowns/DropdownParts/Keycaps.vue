<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import KbdKey, { type KbdKeySize } from '../../../KbdKey/KbdKey.vue';

/** Keycaps, quiet by default. `size`: `xs` in a row (default), `2xs` in a footer strip of hints. */
withDefaults(defineProps<{ keys: readonly string[]; row?: boolean; size?: KbdKeySize }>(), { size: 'xs' });
</script>

<template>
  <span :class="[styles.kc, row ? styles.kcRow : undefined]" aria-hidden="true">
    <KbdKey v-for="(k, i) in keys" :key="i" :size="size" quiet :label="k" />
  </span>
</template>
