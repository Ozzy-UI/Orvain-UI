<script setup lang="ts">
import type { DDMark } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import ModelTile from '../../../ModelTile/ModelTile.vue';

/** The model chip's face: the stacked marks of what is on. */
withDefaults(defineProps<{ marks: readonly DDMark[]; added?: number }>(), { added: -1 });
</script>

<template>
  <span :class="styles.marks">
    <ModelTile
      v-for="(m, i) in marks.slice(0, 3)"
      :key="`${m}${i}`"
      :model="m"
      size="sm"
      :class="[styles.mt, i === added && styles.sqIn]"
    />
  </span>
</template>
