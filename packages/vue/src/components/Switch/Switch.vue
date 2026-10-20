<script setup lang="ts">
import { computed, type ButtonHTMLAttributes } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Switch/Switch.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "✅ Active" axis — colour treatment when checked. */
export type SwitchIntent = 'grey' | 'brand';

/** Figma "Size" axis — md = Medium 44×24, sm = Small 37×20, xs = x-Small 29×16. */
export type SwitchSize = 'md' | 'sm' | 'xs';

export interface SwitchProps {
  /** Controlled checked state. Use with `update:checked` via v-model:checked. */
  checked?: boolean;
  /** Uncontrolled initial checked state. Ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma "✅ Active" — colour treatment when checked (default 'grey'). */
  intent?: SwitchIntent;
  /** Figma "Size" — md (44×24, default) | sm (37×20) | xs (29×16). */
  size?: SwitchSize;
  /** Figma "☄️ Icon" — render the ×/✓ glyph inside the thumb. */
  icon?: boolean;
  /** Figma "Rings" variant — halo around the track (same look as focus). */
  rings?: boolean;
  /** Off track in a light brand tint instead of grey (website settings rows). */
  offTint?: boolean;
  /** Read-only: looks disabled (Figma "Read-Only") but stays focusable and
   *  announces its state; click / Space / Enter don't toggle. */
  readOnly?: boolean;
  disabled?: boolean;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  /** Forwarded to the underlying <button name="…">. */
  name?: string;
  id?: string;
}

const props = withDefaults(defineProps<SwitchProps>(), {
  /* Opt out of Vue's absent-Boolean → false cast so an unset `checked`
     stays undefined and the switch runs uncontrolled (defaultChecked). */
  checked: undefined,
  defaultChecked: false,
  intent:    'grey',
  size:      'md',
  icon:      false,
  rings:     false,
  offTint:   false,
  readOnly:  false,
  disabled:  false,
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
}>();

const [isChecked, setChecked] = useControllableState<boolean>({
  value: () => props.checked,
  defaultValue: props.defaultChecked,
  onChange: (next) => {
    emit('update:checked', next);
    emit('checkedChange', next);
  },
  name: 'Switch checked',
});

const INTENT_CLASS: Record<SwitchIntent, string | undefined> = {
  grey:  styles.intentGrey,
  brand: styles.intentBrand,
};

const rootClass = computed(() =>
  clsx(
    styles.root,
    isChecked.value && styles.checked,
    isChecked.value && INTENT_CLASS[props.intent],
    props.disabled && styles.disabled,
    props.readOnly && styles.readOnly,
    props.rings && styles.rings,
    props.offTint && styles.offTint,
  ),
);

function handleClick(event: MouseEvent) {
  /* Read-only stays in the tab order but never toggles. */
  if (props.readOnly) {
    event.preventDefault();
    return;
  }
  if (event.defaultPrevented || props.disabled) return;
  setChecked(!isChecked.value);
}

type ButtonBindings = Pick<
  ButtonHTMLAttributes,
  'name' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'id'
>;
function buttonBindings(): ButtonBindings {
  return {
    name: props.name,
    'aria-label': ariaLabel.value,
    'aria-labelledby': props.ariaLabelledby,
    'aria-describedby': props.ariaDescribedby,
    id: props.id,
  };
}

/** Inner ✓ glyph — Figma export (Icons/check, viewBox 8×8, 0.533 line). */
const CHECK_PATHS = ['M1.66667 4.4L3.41667 6L6.33333 2'];

/** Inner × glyph — Figma export (Icons/close, viewBox 8×8, 0.533 line). */
const X_PATHS = ['M5.5 2.5L2.5 5.5', 'M5.5 5.5L2.5 2.5'];

const glyphPaths = computed(() => (isChecked.value ? CHECK_PATHS : X_PATHS));
</script>

<template>
  <button
    type="button"
    role="switch"
    :class="rootClass"
    :aria-checked="isChecked"
    :aria-readonly="readOnly || undefined"
    :disabled="disabled || undefined"
    :data-state="isChecked ? 'on' : 'off'"
    :data-intent="intent"
    :data-size="size"
    :data-icon="icon || undefined"
    :data-readonly="readOnly || undefined"
    v-bind="buttonBindings()"
    @click="handleClick"
  >
    <span :class="styles.thumb" aria-hidden="true">
      <svg
        v-if="icon"
        :class="styles.glyph"
        viewBox="0 0 8 8"
        fill="none"
        stroke="currentColor"
        stroke-width="0.533333"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
        aria-hidden="true"
      >
        <path v-for="d in glyphPaths" :key="d" :d="d" vector-effect="non-scaling-stroke" />
      </svg>
    </span>
  </button>
</template>
