<script setup lang="ts">
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/StepBullet/StepBullet.module.css';

export type StepBulletState = 'upcoming' | 'current' | 'done';

export interface StepBulletProps {
  /** The step's number, shown in an upcoming or current bullet. A done bullet shows a check instead. */
  number: number;
  /** Where the step is in the track. Default `upcoming`. `current` is exposed as `aria-current="step"`. */
  state?: StepBulletState;
  /** Native disabled. */
  disabled?: boolean;
}

withDefaults(defineProps<StepBulletProps>(), { state: 'upcoming', disabled: false });
</script>

<!--
  The 28px round bullet of a step track: a number, a brand ring while current, a brand fill and a
  check once done. It is a button, so the track can let people go back to a step. The name is yours
  (`aria-label`): start it with the number the bullet shows (WCAG 2.5.3) and, for a done step,
  say it is completed ("1 of 4: Account", "Account, completed (step 1 of 4)").
-->
<template>
  <button
    type="button"
    :class="clsx(styles.root, state === 'current' && styles.current, state === 'done' && styles.done)"
    :aria-current="state === 'current' ? 'step' : undefined"
    :disabled="disabled"
  >
    <template v-if="state === 'done'">
      <IconBase :icon="iconCheck" :size="12" :stroke-width="4" :class="styles.check" />
      <span :class="styles.sr">{{ number }}</span>
    </template>
    <template v-else>{{ number }}</template>
  </button>
</template>
