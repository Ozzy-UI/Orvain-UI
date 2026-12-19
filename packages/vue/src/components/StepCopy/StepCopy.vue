<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import Text from '../Text/Text.vue';
import type { StepBulletState } from '../StepBullet/StepBullet.vue';
import styles from '@orvain/styles/components/StepCopy/StepCopy.module.css';

export interface StepCopyProps {
  /** The step's name. */
  label: string;
  /** A line under the label. Ignored when `summary` is given. */
  description?: string;
  /** A line shown instead of `description`, clamped to two lines (the answer of a finished step). */
  summary?: string;
  /** The step's state: an upcoming label is secondary ink, an error label is the error ink. Default `upcoming`. */
  state?: StepBulletState;
  /** `start` (default) or `center` (a label under its bullet). */
  align?: 'start' | 'center';
}

const props = withDefaults(defineProps<StepCopyProps>(), { description: undefined, summary: undefined, state: 'upcoming', align: 'start' });
const tone = computed(() => (props.state === 'error' ? 'error' : props.state === 'upcoming' ? 'secondary' : 'primary'));
</script>

<!-- A step's text: the label with a description or a summary under it. -->
<template>
  <span :class="clsx(styles.root, align === 'center' && styles.center)">
    <Text as="span" :size="14" weight="semiBold" leading="snug" :tone="tone">{{ label }}</Text>
    <Text v-if="summary" as="span" :size="12" weight="regular" leading="normal" tone="secondary" :lines="2">{{ summary }}</Text>
    <Text v-else-if="description" as="span" :size="12" weight="regular" leading="normal" tone="secondary">{{ description }}</Text>
  </span>
</template>
