<script setup lang="ts">
import ProgressBar from '../ProgressBar/ProgressBar.vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** A thin progress line, `value` 0 to 100; it grows when the step changes. */
defineProps<{ value: number }>();
</script>

<template>
  <ProgressBar :class="styles.line" :value="value" intent="ink" size="3" aria-hidden="true" />
</template>
