<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The title and description, 6px apart; `center` centres them. */
withDefaults(defineProps<{ align?: 'start' | 'center' | undefined }>(), { align: 'start' });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="[styles.text, align === 'center' && styles.textCenter]"><slot /></div>
</template>
