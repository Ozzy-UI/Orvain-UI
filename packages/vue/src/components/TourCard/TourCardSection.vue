<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** A padded block of the card (12px between its parts, `tight` 10px). */
withDefaults(defineProps<{ tight?: boolean | undefined }>(), { tight: false });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="[styles.section, tight && styles.sectionTight]"><slot /></div>
</template>
