<script setup lang="ts">
import { clsx } from 'clsx';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** A progress ring: a quiet track and a stroke that fills clockwise, drawn with the shared ProgressRing. Decorative; the block names the progress. Internal. */
const props = defineProps<{ size: number; strokeWidth: number; pct: number; onDark?: boolean }>();
</script>

<template>
  <ProgressRing :class="clsx(styles.rg, props.onDark && styles.rgOn)" :width="props.size" :height="props.size" :value="props.pct" :max="100" :size="props.size" :stroke-width="props.strokeWidth" />
</template>
