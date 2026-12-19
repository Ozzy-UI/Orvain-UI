<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/QuickRangeOption/QuickRangeOption.module.css';

export type QuickRangeOptionState =
  | 'default'
  | 'hover'
  | 'active'
  | 'active-brand'
  | 'active-brand-border'
  | 'disabled';

export type QuickRangeOptionSize = 'md' | 'lg';
export type QuickRangeOptionAlign = 'start' | 'center';

export interface QuickRangeOptionProps {
  /** Figma "State" axis. `hover` forces the hover look; the other values are toggled-on / disabled. */
  state?: QuickRangeOptionState;
  /** Figma "Pill" axis — full-radius rounding when true. */
  pill?: boolean;
  /** Figma "Border" axis — adds a 1px stroke (brand-coloured for `active-brand-border`). */
  border?: boolean;
  /** Height: `md` 36px (default) or `lg` 40px. A two-line option grows with its text. */
  size?: QuickRangeOptionSize;
  /** Where the label sits: `start` (default) or `center` (e.g. a time in a grid of slots). */
  align?: QuickRangeOptionAlign;
  /** Fill the width of the container instead of the fixed 168px. */
  fullWidth?: boolean;
  /** No fill at rest, for options that sit on a tinted rail. Hover and picked states keep their fill. */
  plain?: boolean;
  /** Not available any more: the label is struck through and the option is disabled. */
  taken?: boolean;
  /** Optional second, quieter line under the label (e.g. the date behind "Tomorrow"). */
  description?: string;
  /** Label text (Figma "Edit Text"). */
  label?: string;
  /** Mirrors `<button disabled>` — additionally honoured by `state='disabled'`. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<QuickRangeOptionProps>(), {
  state: 'default',
  pill: false,
  border: false,
  size: 'md',
  align: 'start',
  fullWidth: false,
  plain: false,
  taken: false,
  disabled: false,
});

defineSlots<{
  /** Label override — falls back to the `label` prop. */
  default?(): unknown;
  /** Second line override — falls back to the `description` prop. */
  description?(): unknown;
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

const slots = useSlots();

const isDisabled = computed(
  () => props.disabled || props.taken || props.state === 'disabled',
);

const hasDescription = computed(() => !!slots.description || !!props.description);

const isPressed = computed(() => PRESSED_STATES.has(props.state));

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.pill && styles.pill,
    props.border && styles.bordered,
    props.size === 'lg' && styles.sizeLg,
    props.align === 'center' && styles.alignCenter,
    props.fullWidth && styles.fullWidth,
    props.plain && styles.plain,
    hasDescription.value && styles.twoLine,
    stateClassMap[props.state],
    props.taken && styles.taken,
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
    <span v-if="hasDescription" :class="styles.text">
      <span :class="styles.label">
        <slot>{{ label }}</slot>
      </span>
      <span :class="styles.description">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <span v-else :class="styles.label">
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
