<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The step description, muted. It describes the dialog. `swap` fades it in when it changes. */
export interface TourCardWordsProps {
  /** The id the dialog is described by. */
  id?: string | undefined;
  /** Fades in when it changes (give it a new key per step). */
  swap?: boolean | undefined;
}
withDefaults(defineProps<TourCardWordsProps>(), { id: undefined, swap: false });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <p :id="id" :class="[styles.description, swap && styles.swap]"><slot /></p>
</template>
