<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import StepBullet from '../StepBullet/StepBullet.vue';
import type { StepBulletState } from '../StepBullet/StepBullet.vue';
import StepConnector from '../StepConnector/StepConnector.vue';
import StepCopy from '../StepCopy/StepCopy.vue';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';

export interface StepRailItem {
  key?: string;
  label: string;
  description?: string;
  summary?: string;
  icon?: IconSource;
  href?: string;
  disabled?: boolean;
}

/**
 * The rail of StepIndicator (variant="rail"): a vertical track of StepBullet, StepConnector and
 * StepCopy, each step a link (`href`) or a button (`stepClick`). The current step is
 * `aria-current="step"`. Internal part: not exported from the package entries.
 */
const props = withDefaults(defineProps<{
  steps: StepRailItem[];
  states: StepBulletState[];
  /** Screen-reader words after a done / the current step (", completed", ", current step"). */
  doneWord: string;
  currentWord: string;
  /** Fold into a row of bullets when the surrounding container is under 560px wide. */
  fold?: boolean;
  size?: 'md' | 'sm';
  clickable: boolean;
}>(), { fold: false, size: 'md' });

const emit = defineEmits<{ (e: 'stepClick', index: number): void }>();

const stateOf = (i: number): StepBulletState => props.states[i] ?? 'upcoming';
// The current step and a disabled one do nothing when pressed.
const inert = (i: number) => !!props.steps[i]?.disabled || stateOf(i) === 'current';

function onLink(e: MouseEvent, i: number) {
  if (props.steps[i]?.disabled) {
    e.preventDefault();
    return;
  }
  emit('stepClick', i);
}
function onButton(i: number) {
  if (!inert(i)) emit('stepClick', i);
}
</script>

<template>
  <ol :class="clsx(styles.railList, fold && styles.railFold)">
    <li
      v-for="(step, i) in steps"
      :key="step.key ?? i"
      :class="clsx(styles.railStep, stateOf(i) === 'done' && styles.railDone)"
    >
      <component
        :is="step.href != null ? 'a' : clickable ? 'button' : 'div'"
        :href="step.href"
        :type="step.href == null && clickable ? 'button' : undefined"
        :class="clsx(styles.railButton, step.href == null && !clickable && styles.railStatic)"
        :aria-current="stateOf(i) === 'current' ? 'step' : undefined"
        :aria-disabled="(step.href != null ? step.disabled : clickable && inert(i)) || undefined"
        @click="step.href != null ? onLink($event, i) : clickable ? onButton(i) : undefined"
      >
        <StepBullet
          as="span"
          :class="styles.railBullet"
          :number="i + 1"
          :state="stateOf(i)"
          :size="size"
          :icon="step.icon"
          :data-state="stateOf(i)"
          :aria-current="undefined"
          aria-hidden="true"
        />
        <StepConnector v-if="i < steps.length - 1" orientation="vertical" :class="styles.railLine" />
        <StepCopy
          :class="styles.railCopy"
          :label="step.label"
          :state="stateOf(i)"
          :summary="step.summary"
          :description="step.description"
        />
        <span :class="styles.srOnly">{{ stateOf(i) === 'done' ? doneWord : stateOf(i) === 'current' ? currentWord : '' }}</span>
      </component>
    </li>
  </ol>
</template>
