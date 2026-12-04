<script setup lang="ts">
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import Keycaps from './Keycaps.vue';

/** A hint of the footer strip: its keycaps (2xs) and the word they do. */
defineProps<{ keys: readonly string[] }>();
defineSlots<{ default(): unknown }>();
</script>

<template>
  <span :class="styles.k"><Keycaps :keys="keys" size="2xs" /><slot /></span>
</template>
