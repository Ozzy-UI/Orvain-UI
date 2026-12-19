<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconAlert, iconCheck } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/StepBullet/StepBullet.module.css';

export type StepBulletState = 'upcoming' | 'current' | 'done' | 'error';
export type StepBulletSize = 'md' | 'sm';

export interface StepBulletProps {
  /** The step's number, shown in an upcoming or current bullet. A done bullet shows a check instead. */
  number: number;
  /** Where the step is in the track. Default `upcoming`. `current` is exposed as `aria-current="step"`. */
  state?: StepBulletState;
  /** Shown instead of the number while the step is not done or in error. */
  icon?: IconSource;
  /** `md` 28px (default) or `sm` 24px. */
  size?: StepBulletSize;
  /** `button` (default) or a static `span` for a read-only list. */
  as?: 'button' | 'span';
  /** Native disabled (button only). */
  disabled?: boolean;
}

const props = withDefaults(defineProps<StepBulletProps>(), { state: 'upcoming', size: 'md', as: 'button', disabled: false });

const swapped = computed(() => props.state === 'done' || props.state === 'error');
const glyph = computed(() => (props.size === 'sm' ? 12 : 14));
</script>

<!--
  The round bullet of a step track: a number (or `icon`), a brand ring while current, a brand
  fill and a check once done, an alert glyph on error. By default it is a button, so the track can
  let people go back to a step; `as="span"` draws it static. The name is yours (`aria-label`):
  start it with the number the bullet shows (WCAG 2.5.3) and, for a done step, say it is completed
  ("1 of 4: Account", "Account, completed (step 1 of 4)").
-->
<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    :class="clsx(
      styles.root,
      size === 'sm' && styles.sm,
      state === 'current' && styles.current,
      state === 'done' && styles.done,
      state === 'error' && styles.error,
      as === 'span' && styles.static,
    )"
    :aria-current="state === 'current' ? 'step' : undefined"
    :disabled="as === 'button' ? disabled : undefined"
  >
    <span :class="clsx(styles.layer, styles.layerBase)" :aria-hidden="swapped || undefined">
      <IconBase v-if="icon" :icon="icon" :size="glyph" aria-hidden="true" />
      <template v-else>{{ number }}</template>
    </span>
    <span :class="clsx(styles.layer, styles.layerCheck)" aria-hidden="true">
      <IconBase :icon="iconCheck" :size="size === 'sm' ? 10 : 12" :stroke-width="4" />
    </span>
    <span :class="clsx(styles.layer, styles.layerAlert)" aria-hidden="true">
      <IconBase :icon="iconAlert" :size="glyph" />
    </span>
    <span v-if="swapped" :class="styles.sr">{{ number }}</span>
  </component>
</template>
