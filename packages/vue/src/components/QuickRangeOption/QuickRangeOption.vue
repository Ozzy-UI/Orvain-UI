<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/QuickRangeOption/QuickRangeOption.module.css';

export type QuickRangeOptionState =
  | 'default'
  | 'hover'
  | 'active'
  | 'active-brand'
  | 'active-brand-border'
  | 'disabled';

export interface QuickRangeOptionProps {
  /** Figma "State" axis. `hover` forces the hover look; the other values are toggled-on / disabled. */
  state?: QuickRangeOptionState;
  /** Figma "Pill" axis — full-radius rounding when true. */
  pill?: boolean;
  /** Figma "Border" axis — adds a 1px stroke (1.5px bottom for `active-brand-border`). */
  border?: boolean;
  /** Label text (Figma "Edit Text"). */
  label?: string;
  /** Mirrors `<button disabled>` — additionally honoured by `state='disabled'`. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<QuickRangeOptionProps>(), {
  state: 'default',
  pill: false,
  border: false,
  disabled: false,
});

defineSlots<{
  /** Label override — falls back to the `label` prop. */
  default?(): unknown;
  /** Optional 16×16 icon before the label. */
  leftIcon?(): unknown;
  /** Optional 16×16 icon after the label. */
  rightIcon?(): unknown;
}>();

defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const stateClassMap: Record<QuickRangeOptionState, string | undefined> = {
  default:               undefined,
  hover:                 styles.stateHover,
  active:                styles.stateActive,
  'active-brand':        styles.stateActiveBrand,
  'active-brand-border': styles.stateActiveBrandBorder,
  disabled:              styles.stateDisabled,
};

const PRESSED_STATES = new Set<QuickRangeOptionState>([
  'active',
  'active-brand',
  'active-brand-border',
]);

const isDisabled = computed(
  () => props.disabled || props.state === 'disabled',
);

const isPressed = computed(() => PRESSED_STATES.has(props.state));

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.pill && styles.pill,
    props.border && styles.bordered,
    stateClassMap[props.state],
  ),
);
</script>

<template>
  <button
    type="button"
    :class="rootClass"
    :disabled="isDisabled"
    :aria-pressed="isPressed ? 'true' : undefined"
    :data-state="state"
    @click="(e) => $emit('click', e)"
  >
    <span
      v-if="$slots.leftIcon"
      :class="styles.iconSlot"
      aria-hidden="true"
    >
      <slot name="leftIcon" />
    </span>
    <span :class="styles.label">
      <slot>{{ label }}</slot>
    </span>
    <span
      v-if="$slots.rightIcon"
      :class="styles.iconSlot"
      aria-hidden="true"
    >
      <slot name="rightIcon" />
    </span>
  </button>
</template>
