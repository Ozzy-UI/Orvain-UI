<script setup lang="ts">
import { clsx } from 'clsx';
import StepBullet from '../StepBullet/StepBullet.vue';
import type { StepBulletState } from '../StepBullet/StepBullet.vue';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';

export interface StepRingItem {
  key?: string;
  label: string;
  description?: string;
}

/**
 * The ring look of StepIndicator (variant="ring"): a 28px StepBullet, a 14/600 label with a
 * description line and a connector that fills once the step is done, in a row or a column.
 * StepProgress renders this list on its own; StepIndicator renders it inside its root.
 * Internal part: not exported from the package entries.
 */
defineProps<{
  steps: StepRingItem[];
  /** The state of each step, by index. */
  states: StepBulletState[];
  /** The accessible name of each bullet, by index. */
  names: string[];
  orientation: 'horizontal' | 'vertical';
  /** Makes the bullets actionable; without it they are disabled buttons. */
  clickable: boolean;
}>();

const emit = defineEmits<{ (e: 'stepClick', index: number): void }>();
</script>

<template>
  <ol :class="clsx(styles.ringRoot, orientation === 'vertical' ? styles.ringVertical : styles.ringHorizontal)">
    <li
      v-for="(step, i) in steps"
      :key="step.key ?? i"
      :class="clsx(styles.ringStep, states[i] === 'done' && styles.ringDone)"
    >
      <StepBullet
        :number="i + 1"
        :state="states[i] ?? 'upcoming'"
        :disabled="!clickable"
        :aria-label="names[i]"
        @click="emit('stepClick', i)"
      />
      <div :class="styles.ringCopy">
        <span :class="styles.ringLabel">{{ step.label }}</span>
        <span v-if="step.description != null" :class="styles.ringDesc">{{ step.description }}</span>
      </div>
      <span v-if="i !== steps.length - 1" :class="styles.ringConnector" aria-hidden="true" />
    </li>
  </ol>
</template>
