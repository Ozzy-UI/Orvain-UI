<script setup lang="ts">
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
/**
 * The card's buttons (default slot).
 * `split`: a ruled footer, the `progress` slot at the start and the buttons at the end.
 * `row`: a ruled row of buttons, the last one pushed to the end (Back, Skip tour, Next).
 * `bare`: no rule, one tight row (a round Back, a progress line, Next).
 */
export interface TourCardFooterProps {
  look?: 'split' | 'row' | 'bare' | undefined;
}
withDefaults(defineProps<TourCardFooterProps>(), { look: 'split' });
defineSlots<{ default?(): unknown; progress?(): unknown }>();
</script>

<template>
  <div v-if="look === 'split'" :class="styles.footer">
    <slot name="progress" />
    <span :class="styles.actions"><slot /></span>
  </div>
  <div v-else :class="[styles.footer, look === 'row' ? styles.footerRow : styles.footerBare]"><slot /></div>
</template>
