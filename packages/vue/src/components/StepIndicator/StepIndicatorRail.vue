<script setup lang="ts">
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconCheck } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';

export type StepRailState = 'upcoming' | 'current' | 'done';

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
 * The rail of StepIndicator (variant="rail"): a vertical navigation rail of 28px ring bullets
 * (a step's icon or its number; a check once done), each step a link (`href`) or a button
 * (`stepClick`) with its label and a description or summary line. The current step is
 * `aria-current="step"`. Internal part: not exported from the package entries.
 */
const props = defineProps<{
  steps: StepRailItem[];
  states: StepRailState[];
  /** Screen-reader words after a done / the current step (", completed", ", current step"). */
  doneWord: string;
  currentWord: string;
  /** Fold into a row of bullets when the surrounding container is under 700px wide. */
  fold?: boolean;
  clickable: boolean;
}>();

const emit = defineEmits<{ (e: 'stepClick', index: number): void }>();

const stateOf = (i: number): StepRailState => props.states[i] ?? 'upcoming';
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
      :class="clsx(styles.railStep, stateOf(i) === 'done' && styles.railDone, stateOf(i) === 'current' && styles.railCurrent)"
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
        <span :class="styles.railBullet" aria-hidden="true">
          <IconBase v-if="step.icon" :icon="step.icon" :size="14" :class="styles.railGlyph" />
          <span v-else :class="clsx(styles.railGlyph, styles.railNum)">{{ i + 1 }}</span>
          <IconBase :icon="iconCheck" :size="13" :stroke-width="2.4" :class="styles.railCheck" />
        </span>
        <span :class="styles.railText">
          <b :class="styles.railLabel">{{ step.label }}</b>
          <span v-if="step.summary" :class="clsx(styles.railLine, styles.railSummary)">{{ step.summary }}</span>
          <span v-else-if="step.description" :class="styles.railLine">{{ step.description }}</span>
        </span>
        <span :class="styles.srOnly">{{ stateOf(i) === 'done' ? doneWord : stateOf(i) === 'current' ? currentWord : '' }}</span>
      </component>
    </li>
  </ol>
</template>
