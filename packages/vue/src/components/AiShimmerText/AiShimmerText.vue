<script setup lang="ts">
import { clsx } from 'clsx';
import shimmer from '@orvain/styles/internal/Shimmer.module.css';
import styles from '@orvain/styles/components/AiShimmerText/AiShimmerText.module.css';

/**
 * AiShimmerText — text with a glint that sweeps across while the assistant
 * works. E.g. "Checking approval thresholds…". Same timing as Skeleton's shimmer;
 * under reduced motion it is plain muted text. It is not a live region: put
 * the announcement in one status (AiThinking does).
 */
export interface AiShimmerTextProps {
  /** Run the shimmer. False shows the text plainly. Default true. */
  active?: boolean;
}

withDefaults(defineProps<AiShimmerTextProps>(), { active: true });

defineSlots<{
  /** The text. */
  default?(): unknown;
}>();
</script>

<template>
  <span :class="clsx(styles.root, active && shimmer.text)" :data-active="active || undefined"><slot /></span>
</template>
