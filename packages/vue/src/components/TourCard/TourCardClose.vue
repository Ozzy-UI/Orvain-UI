<script setup lang="ts">
import { iconClose } from '@orvain/icons';
import IconButton from '../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/** The close (Skip tour) button in the top corner: a 32px round icon button. Attributes and listeners land on the button. */
withDefaults(defineProps<{ look?: 'tertiary' | 'soft' | undefined }>(), { look: 'tertiary' });
</script>

<template>
  <IconButton :size="32" :look="look" shape="round" :icon="iconClose" :class="styles.close" />
</template>
