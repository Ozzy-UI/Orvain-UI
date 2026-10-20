<script setup lang="ts">
import styles from '@orvain/styles/components/DropzoneField/DropzoneField.module.css';

defineSlots<{
  /** Content; mirrors React `children`. */
  default?(): unknown;
}>();
</script>

<!-- Vertical stack of full-width items, 8px apart. -->
<template>
  <div :class="styles.stack"><slot /></div>
</template>
