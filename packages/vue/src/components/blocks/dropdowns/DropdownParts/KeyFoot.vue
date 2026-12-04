<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';

/** The footer strip of keycap hints (hidden in the sheet). */
defineSlots<{ default(): unknown }>();
</script>

<template>
  <div :class="[styles.foot, styles.hintKeys]" aria-hidden="true"><slot /></div>
</template>
