<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The step title: 16/700 (`size="lg"`: 18). It names the dialog. `swap` fades it in when it changes (give it a new key per step). */
withDefaults(defineProps<{ id?: string | undefined; swap?: boolean | undefined; size?: 'md' | 'lg' | undefined }>(), { id: undefined, swap: false, size: 'md' });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <p :id="id" :class="[styles.title, size === 'lg' && styles.titleLg, swap && styles.swap]"><slot /></p>
</template>
