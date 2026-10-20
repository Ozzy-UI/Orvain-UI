<script setup lang="ts">
/**
 * RatingBar — Figma "Rating Bar [1.0]" (5288:222). A WAI-ARIA radio group
 * of five options: roving tabindex, Arrow keys / Home / End move and select,
 * Space / Enter select (native button activation).
 */
import { computed, ref } from 'vue';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import RatingBarOption from '../RatingBarOption/RatingBarOption.vue';
import FormValue from '../../internal/FormValue.vue';
import { useFocusOut, useFormReset } from '../../internal/formField';
import styles from '@orvain/styles/components/RatingBar/RatingBar.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "Rating Bar [1.0]" (5288:222) Type axis. */
export type RatingBarType = 'emoji' | 'number' | 'star' | 'heart';

export interface RatingBarProps {
  /** Form field name. Submits the rating as a string, "1".."5" (an empty string when nothing is picked). */
  name?: string;
  /** Id of the `<form>` the field belongs to when it isn't inside it (native `form` attribute). */
  form?: string;
  /** Nothing picked blocks a native form submit (constraint validation). */
  required?: boolean;
  /** Cell content. Defaults to 'emoji' (Figma default variant). */
  type?: RatingBarType;
  /** Controlled value (`v-model`), 1..5 (0 = nothing selected). */
  modelValue?: number;
  /** Uncontrolled initial value. Defaults to 0. */
  defaultValue?: number;
  /** Image sources for the five Emoji cells (type="emoji"). Unset cells show
   *  Figma's "Grinning Face with Smiling Eyes" (vector, from the icon registry). */
  emojis?: string[];
  /** Shows the value but does not change it. */
  readOnly?: boolean;
}

const props = withDefaults(defineProps<RatingBarProps>(), {
  type: 'emoji',
  modelValue: undefined,
  defaultValue: 0,
  // Figma uses "Grinning Face with Smiling Eyes" in all five Emoji cells: unset
  // cells fall back to that vector in RatingBarOption.
  emojis: undefined,
  readOnly: false,
  required: false,
});
const { ariaLabel } = useAriaLabel(() => 'Rating');

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'valueChange', value: number): void;
  /** Focus left the whole group (not a move between its options). */
  (e: 'blur', event: FocusEvent): void;
}>();

const OPTIONS = [1, 2, 3, 4, 5];
const [current, setCurrent, isControlled] = useControllableState<number>({
  value: () => props.modelValue,
  defaultValue: () => props.defaultValue,
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'RatingBar value',
});
const rootRef = ref<HTMLDivElement | null>(null);
/** focus() lands on the group's tab stop (the checked option, else the first). */
const focusTabStop = () => rootRef.value?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus();
defineExpose({ focus: focusTabStop });
const focusOut = useFocusOut((event) => emit('blur', event));
useFormReset(rootRef, () => props.form, () => {
  if (!isControlled.value) setCurrent(props.defaultValue);
});

const fillsUpTo = computed(() => props.type === 'star' || props.type === 'heart');
// Design decision: on the Star picker, pointing at a star
// previews every star up to it with the Figma Hover look (unselected cells
// only; selected stars stay orange). Keyboard needs no preview: in the APG
// radio group, arrow keys move focus AND select, so the fill already follows.
const hovered = ref(0);
const previewsHover = computed(() => props.type === 'star' && !props.readOnly);

// Star / Heart fill every option up to the value; Emoji / Number mark the chosen cell only.
function itemState(n: number) {
  const selected = fillsUpTo.value ? n <= current.value : n === current.value;
  if (selected) return 'selected';
  return previewsHover.value && n <= hovered.value ? 'hover' : 'default';
}

function hoverItem(n: number) {
  if (previewsHover.value) hovered.value = n;
}

function optionLabel(n: number) {
  if (props.type === 'star' || props.type === 'heart') return `${n} ${props.type}${n > 1 ? 's' : ''}`;
  return `Rating ${n} of ${OPTIONS.length}`;
}

function select(n: number) {
  if (!props.readOnly) setCurrent(n);
}

// APG radio group: arrows (wrapping) and Home / End move focus and check.
// The checked option is the tab stop, else the first one.
const nav = useListNavigation({
  count: OPTIONS.length,
  activeIndex: () => current.value - 1,
  onActiveIndexChange: (index) => select(index + 1),
  orientation: 'both',
  // Nothing checked: arrows move on from the focused first option.
  fallbackToFirst: true,
});

function handleKeyDown(event: KeyboardEvent) {
  if (!props.readOnly) nav.onKeyDown(event);
}

// Focus alone never checks an option: only arrows and clicks do.
const itemProps = (index: number) => {
  const { ref: itemRef, tabindex } = nav.getItemProps(index);
  return { ref: itemRef, tabindex };
};
</script>

<template>
  <div
    ref="rootRef"
    role="radiogroup"
    :aria-label="ariaLabel"
    :aria-readonly="readOnly || undefined"
    :aria-required="required || undefined"
    :class="styles.root"
    v-on="focusOut"
    @pointerleave="hovered = 0"
  >
    <RatingBarOption
      v-for="(n, index) in OPTIONS"
      :key="n"
      v-bind="itemProps(index)"
      :type="type"
      :state="itemState(n)"
      :value="n"
      :emoji="emojis?.[index]"
      :read-only="readOnly"
      role="radio"
      :aria-checked="n === current"
      :aria-label="optionLabel(n)"
      :class="[styles.cell, !fillsUpTo && n === current && styles.cellSelected]"
      @click="select(n)"
      @pointerenter="hoverItem(n)"
      @keydown="handleKeyDown"
    />
    <FormValue
      :name="name"
      :form="form"
      :value="current >= 1 ? String(current) : ''"
      :required="required"
      @focus-request="focusTabStop"
    />
  </div>
</template>
