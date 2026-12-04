<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** A small caps label ("Try it", "Step 2"). */
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <span :class="styles.eyebrow"><slot /></span>
</template>
