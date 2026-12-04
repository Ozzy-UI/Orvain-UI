<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** A row on top of the step: its parts side by side, the last one pushed to the end. */
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="styles.header"><slot /></div>
</template>
