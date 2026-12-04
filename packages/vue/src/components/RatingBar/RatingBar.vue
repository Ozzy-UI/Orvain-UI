<script setup lang="ts">
/**
 * RatingBar — Figma "Rating Bar [1.0]" (5288:222); the Emoji picker defaults to the
 * rating blocks' tray (`look`). A WAI-ARIA radio group
 * of five options: roving tabindex, Arrow keys / Home / End move and select,
 * Space / Enter select (native button activation).
 */
import { computed, ref, useAttrs } from 'vue';
import Asset from '../Asset/Asset.vue';
import { ratingFaceFor } from '../../internal/ratingFaces';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import RatingBarOption from '../RatingBarOption/RatingBarOption.vue';
import FormValue from '../../internal/FormValue.vue';
import { useFocusOut, useFormReset } from '../../internal/formField';
import styles from '@orvain/styles/components/RatingBar/RatingBar.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enDataRatingBar, enDataShared } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/** Figma "Rating Bar [1.0]" (5288:222) Type axis. */
export type RatingBarType = 'emoji' | 'number' | 'star' | 'heart';

/**
 * Look of the Emoji picker: `tray` (default, the rating blocks' look: a borderless
 * 16px-radius tray, 52px cells, 30px faces, a white thumb that slides to the pick) or
 * `grid` (Figma "Rating Bar [1.0]": a bordered 320 x 44 row of 64px cells, 20px faces) or
 * `round` (compact: five 44px round cells with 26px faces and no tray; the pick is a raised disc).
 * Number / Star / Heart always draw the grid.
 */
export type RatingBarLook = 'tray' | 'grid' | 'round';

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
  /** Emoji look: `tray` (default), `grid` or `round`. Ignored by the other types (always `grid`). */
  look?: RatingBarLook;
  /** Accessible name of each option, 1..5 (e.g. "1 of 5, Very dissatisfied"). Default: "Rating 1 of 5" / "1 star". */
  getOptionLabel?: (value: number) => string;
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
  look: 'tray',
  getOptionLabel: undefined,
});
const t = useMessages(enDataRatingBar, enDataShared);
const attrs = useAttrs();
// A group named by a visible heading (aria-labelledby) takes no default name.
const { ariaLabel } = useAriaLabel(() => (attrs['aria-labelledby'] ? undefined : t('data.shared.rating')));
// `round` draws the tray's cells (same faces and keys) without the tray or its thumb.
const round = computed(() => props.look === 'round' && props.type === 'emoji');
const tray = computed(() => (props.look === 'tray' || round.value) && props.type === 'emoji');

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
  (e: 'valueChange', value: number): void;
  /** Focus left the whole group (not a move between its options). */
  (e: 'blur', event: FocusEvent): void;
  /** The option under the pointer (1..5), and 0 when the pointer leaves it. */
  (e: 'hoverChange', value: number): void;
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
  emit('hoverChange', n);
}

function optionLabel(n: number) {
  if (props.getOptionLabel) return props.getOptionLabel(n);
  if (props.type === 'star') return t(n > 1 ? 'data.ratingBar.starMany' : 'data.ratingBar.starOne', { count: n });
  if (props.type === 'heart') return t(n > 1 ? 'data.ratingBar.heartMany' : 'data.ratingBar.heartOne', { count: n });
  return t('data.ratingBar.option', { number: n, total: OPTIONS.length });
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
    :class="[styles.root, tray && (round ? styles.round : styles.tray), tray && current >= 1 && styles.trayPicked, tray && readOnly && styles.trayReadOnly]"
    :style="tray ? { '--rating-bar-index': Math.max(current - 1, 0) } : undefined"
    v-on="focusOut"
    @pointerleave="hovered = 0"
  >
    <template v-if="tray">
      <span v-if="!round" :class="styles.thumb" aria-hidden="true" />
      <!-- Tray cell: a 52px button with a 30px face; the thumb under the pick is the selected look. -->
      <button
        v-for="(n, index) in OPTIONS"
        :key="n"
        v-bind="itemProps(index)"
        type="button"
        role="radio"
        :aria-checked="n === current"
        :aria-label="optionLabel(n)"
        :class="styles.trayCell"
        @click="select(n)"
        @pointerenter="hoverItem(n)"
        @pointerleave="emit('hoverChange', 0)"
        @keydown="handleKeyDown"
      >
        <span :class="styles.face" aria-hidden="true">
          <img v-if="emojis?.[index]" :src="emojis[index]" alt="" />
          <Asset v-else :asset="ratingFaceFor(n)" :size="30" />
        </span>
      </button>
    </template>
    <template v-else>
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
        @pointerleave="emit('hoverChange', 0)"
        @keydown="handleKeyDown"
      />
    </template>
    <FormValue
      :name="name"
      :form="form"
      :value="current >= 1 ? String(current) : ''"
      :required="required"
      @focus-request="focusTabStop"
    />
  </div>
</template>
