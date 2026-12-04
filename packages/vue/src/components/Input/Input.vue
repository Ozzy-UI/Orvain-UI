<script setup lang="ts">
import { computed, ref, useId, useSlots, watch } from 'vue';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon/Icon.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import { applyInputFormat, fieldHeightOf, resolveFieldSize, type FieldHeight, type InputFormat } from '@orvain/utils';
import styles from '@orvain/styles/components/Input/Input.module.css';
import { useInputAttrs } from '../../internal/useInputAttrs';

export type InputState = 'default' | 'error' | 'success';
/**
 * @deprecated Use a pixel height ({@link FieldHeight}): `xs` = `32`, `md` = `60`.
 * `sm` draws the plain 40.
 */
export type InputSize = 'xs' | 'sm' | 'md';
/** `outline` (default): white with the field border. `filled`: grey fill, no border.
 *  `ghost`: no fill, no border (a field inside a row or a toolbar). */
export type InputAppearance = 'outline' | 'filled' | 'ghost';
/** Text size of the value: `md` follows the height, `sm` is 13px (colour and code fields). */
export type InputTextSize = 'sm' | 'md';

export interface InputProps {
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the red asterisk next to the title; suppresses (Optional).
   *  Also sets the native `required` attribute on the input. */
  required?: boolean;
  /**
   * Renders the muted "(Optional)" suffix when `required` is false.
   * Figma "showOptional" axis — alias kept as `optional` to match the
   * existing header API used across TextArea/OtpInput.
   */
  optional?: boolean;
  /** Figma "State" axis — drives the border color and which footer
   *  message (`errorText` / `successText` / `helperText`) is shown. */
  state?: InputState;
  /** Figma "Pill" axis — rounds the field to a full pill (9999px radius). */
  pill?: boolean;
  /** @deprecated Use `size` (`36`, `40`, `44`, `48`), which draws the same field. */
  fieldSize?: 36 | 40 | 44 | 48;
  /** Field height in px: `32`, `36`, `40`, `44` (default), `48` or `60`.
   *  Radius, padding, text and the icons scale with it. The names `xs` (32), `sm`
   *  (40) and `md` (60) still work but are deprecated. */
  size?: FieldHeight | InputSize;
  /** Field look: `outline` (default), `filled` (grey, no border) or `ghost` (no fill, no border). */
  appearance?: InputAppearance;
  /** Value text size: `md` (default, follows the height) or `sm` (13px). */
  textSize?: InputTextSize;
  /** Combobox mode: the input owns `role="combobox"` (APG combobox with a list popup):
   *  `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded`. Down/Up
   *  open the list, Esc closes it. Drive it with `expanded`, `listboxId`, `activeDescendant`. */
  combobox?: boolean;
  /** Combobox mode: whether the list is open (`aria-expanded`). Default false. */
  expanded?: boolean;
  /** Combobox mode: id of the list (`aria-controls`). */
  listboxId?: string;
  /** Combobox mode: id of the highlighted option (`aria-activedescendant`, only while open). */
  activeDescendant?: string;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field. */
  shadow?: boolean;
  /** Disabled state — flat surface, no border, suppressed focus. */
  disabled?: boolean;
  /**
   * Read-only state — value is shown and selectable but not editable.
   * Flat locked surface; unlike `disabled` it stays focusable and submits.
   */
  readOnly?: boolean;
  /** Neutral hint text below the field. Shown when `state` is `default`. */
  helperText?: string;
  /** Error message below the field. Shown when `state` is `error`. */
  errorText?: string;
  /** Success message below the field. Shown when `state` is `success`. */
  successText?: string;
  /**
   * @deprecated Use `helperText`. Every text field shows its hint under the box
   * (one field anatomy: label, box, hint). `hint` is now drawn there too, as the
   * neutral footer text when `helperText` is not set.
   */
  hint?: string;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  /** Figma footer right text ("Info Here") — e.g. a character count. */
  infoNote?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon). */
  iconProps?: Partial<IconProps>;
  /** Native input value (v-model). */
  modelValue?: string;
  /** Rewrites the text after every edit (card number, phone number, amount) and keeps the
   *  caret on the same character. A function, or a ready-made one from `inputFormats`. */
  format?: InputFormat;
  /** Native input placeholder. */
  placeholder?: string;
  /** Native input id. */
  id?: string;
  /** Native input type. */
  type?: string;
  /** The end adornment is plain text (a count, a unit), not a button: the end padding matches the
   *  start padding instead of the shorter button-side inset. */
  endText?: boolean;
  /** Native input maxlength. */
  maxlength?: number;
}

const props = withDefaults(defineProps<InputProps>(), {
  required: false,
  optional: true,
  state: 'default',
  pill: false,
  size: undefined,
  appearance: 'outline',
  textSize: 'md',
  combobox: false,
  expanded: false,
  shadow: false,
  disabled: false,
  readOnly: false,
  showLabelInfo: false,
  labelInfoFancy: false,
  modelValue: '',
  format: undefined,
  type: 'text',
  endText: false,
});

// React spreads `...rest` onto the native control; route aria-* / name /
// autocomplete there too (e.g. `<FormField>`'s aria-describedby), keep class,
// style, data-* and listeners on the root.
defineOptions({ inheritAttrs: false });
const { controlAttrs, rootAttrs } = useInputAttrs();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  /** Combobox mode: the host should open (Down/Up) or close (Esc) the list (`v-model:expanded`). */
  (e: 'update:expanded', open: boolean): void;
  (e: 'expandedChange', open: boolean): void;
}>();

// Local copy of the value so the field also works without v-model
// (uncontrolled); a new modelValue from the parent still wins.
const localValue = ref(props.modelValue);
watch(
  () => props.modelValue,
  (v) => {
    localValue.value = v;
  },
);

defineSlots<{
  /** Figma "Leading Icon" — 20px glyph before the value (decorative). */
  leadingIcon?(): unknown;
  /** Figma "Trailing Icon" — 18px glyph after the value (decorative). */
  trailingIcon?(): unknown;
  /** Figma "Action" — interactive content at the end of the field, e.g. a
   *  "Verify" `<Button>`. Unlike the icon slots it is not aria-hidden. */
  endAdornment?(): unknown;
  /** A divided segment at the end of the field (a Copy or a menu button): a 1px
   *  divider, then the content flush to the field's edge. Pass a button that fills it. */
  endSegment?(): unknown;
  /** A divided segment at the start of the field (a protocol, a currency or a
   *  scope picker): the content flush to the field's start edge, then a 1px divider. */
  startSegment?(): unknown;
  /** Tokens (chips) before the text, in one wrapping row with it: the field grows
   *  a line at a time. Pass `Tag`s or your own 28px chips. */
  chips?(): unknown;
}>();

const slots = useSlots();

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-ti`);
const footerId = computed(() => `${inputId.value}-footer`);
const showHeader = computed(() => !!props.label);

const isError = computed(() => props.state === 'error');
const isSuccess = computed(() => props.state === 'success');
const footerText = computed(() =>
  isError.value ? props.errorText : isSuccess.value ? props.successText : (props.helperText ?? props.hint),
);
const describedBy = computed(() => (footerText.value ? footerId.value : undefined));

const sizeRule = computed(() => resolveFieldSize(props.size, props.fieldSize));

const rootClass = computed(() =>
  clsx(
    styles.root,
    isError.value && styles.error,
    isSuccess.value && styles.success,
    props.pill && styles.pill,
    sizeRule.value === 36 && styles.size36,
    sizeRule.value === 40 && styles.size40,
    sizeRule.value === 44 && styles.size44,
    sizeRule.value === 48 && styles.size48,
    sizeRule.value === 'xs' && styles.sizeXs,
    props.appearance === 'filled' && styles.filled,
    props.appearance === 'ghost' && styles.ghost,
    props.textSize === 'sm' && styles.textSm,
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
    props.readOnly && !props.disabled && styles.readonly,
  ),
);

const inputRef = ref<HTMLInputElement | null>(null);

defineExpose({ focus: () => inputRef.value?.focus(), input: inputRef });

const comboboxAttrs = computed(() =>
  props.combobox
    ? {
        role: 'combobox',
        'aria-autocomplete': 'list' as const,
        'aria-haspopup': 'listbox' as const,
        'aria-expanded': props.expanded ? ('true' as const) : ('false' as const),
        'aria-controls': props.listboxId,
        'aria-activedescendant': props.expanded ? props.activeDescendant : undefined,
      }
    : {},
);

// Bound only in combobox mode, so a plain field adds no keydown listener of its
// own (the host's handlers, such as Escape on a wrapping group, stay first).
const comboboxListeners = computed(() => (props.combobox ? { keydown: onKeydown } : {}));

function onKeydown(event: KeyboardEvent) {
  if (!props.combobox || event.defaultPrevented) return;
  if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !props.expanded) {
    event.preventDefault();
    emit('update:expanded', true);
    emit('expandedChange', true);
  } else if (event.key === 'Escape' && props.expanded) {
    event.preventDefault();
    event.stopPropagation();
    emit('update:expanded', false);
    emit('expandedChange', false);
  }
}

function onInput(event: Event) {
  applyInputFormat(event.target as HTMLInputElement, props.format);
  localValue.value = (event.target as HTMLInputElement).value;
  emit('update:modelValue', localValue.value);
  emit('valueChange', localValue.value);
}

/**
 * Figma ships two distinct focus visuals — "Active" (muted wash, no
 * ring) and "Focused" (white surface, full ring) — that a plain
 * `:focus-visible` can't distinguish, since browsers treat text fields
 * as focus-visible on click as well as keyboard. Active = focused via
 * pointer (Figma "Active" and "Typing" share the same look: bg .02,
 * #070707 border, no ring); Focused = focus arrived via keyboard (ring).
 */
const pointerDownRef = ref(false);
const isFocused = ref(false);
const focusedViaPointer = ref(false);

function onFieldPointerDown() {
  pointerDownRef.value = true;
}
/** The field is taller than the 20px text line: a click on its padding or a
 *  decorative icon should still focus the input (as a pointer focus, not Tab). */
function onFieldAreaPointerDown(e: PointerEvent) {
  const target = e.target as HTMLElement;
  if (props.disabled || target === inputRef.value || target.closest('button, a')) return;
  e.preventDefault(); // keep the caret where it is, no text-selection drag
  pointerDownRef.value = true;
  inputRef.value?.focus();
}
function onFocus() {
  isFocused.value = true;
  focusedViaPointer.value = pointerDownRef.value;
  pointerDownRef.value = false;
}
function onBlur() {
  isFocused.value = false;
  focusedViaPointer.value = false;
}

const isActiveState = computed(() => isFocused.value && focusedViaPointer.value);
const isFocusedState = computed(() => isFocused.value && !isActiveState.value);

const interactionState = computed(() =>
  isActiveState.value ? 'active' : isFocusedState.value ? 'focused' : undefined,
);

// Slots are not reactive: read them per render, not in a computed.
const fieldClass = () =>
  clsx(
    styles.field,
    isActiveState.value && styles.active,
    isFocusedState.value && styles.focusedRing,
    !!slots.chips && styles.hasChips,
    props.endText && styles.endText,
    !!slots.endSegment && styles.hasEndSegment,
    !!slots.startSegment && styles.hasStartSegment,
  );
</script>

<template>
  <div
    v-bind="rootAttrs()"
    :class="rootClass"
    :aria-disabled="disabled || undefined"
    :data-state="state"
    :data-pill="pill || undefined"
    :data-field-size="fieldSize ?? (typeof sizeRule === 'number' ? sizeRule : undefined)"
    :data-size="fieldHeightOf(sizeRule)"
    :data-appearance="appearance === 'outline' ? undefined : appearance"
    :data-shadow="shadow || undefined"
    :data-interaction="interactionState"
  >
    <FieldLabel
      v-if="showHeader"
      :class="styles.label"
      :label="label"
      :html-for="inputId"
      :required="required"
      :optional="optional"
      :show-info="showLabelInfo"
      :info-fancy="labelInfoFancy"
      :icon-props="iconProps"
    />

    <div :class="fieldClass()" data-field-box="" @pointerdown="onFieldAreaPointerDown">
      <div v-if="slots.startSegment" :class="styles.startSegment"><slot name="startSegment" /></div>
      <span v-if="slots.leadingIcon" :class="styles.leadingIcon" aria-hidden="true">
        <slot name="leadingIcon" />
      </span>
      <div v-if="slots.chips" :class="styles.chips">
        <slot name="chips" />
        <input
          :id="inputId"
          ref="inputRef"
          :class="styles.input"
          :type="type"
          :value="localValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readOnly"
          :required="required"
          :maxlength="maxlength"
          :aria-invalid="isError || undefined"
          :aria-describedby="describedBy"
          v-bind="{ ...comboboxAttrs, ...controlAttrs() }"
          @input="onInput"
          v-on="comboboxListeners"
          @pointerdown="onFieldPointerDown"
          @focus="onFocus"
          @blur="onBlur"
        />
      </div>
      <input
        v-else
        :id="inputId"
        ref="inputRef"
        :class="styles.input"
        :type="type"
        :value="localValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readOnly"
        :required="required"
        :maxlength="maxlength"
        :aria-invalid="isError || undefined"
        :aria-describedby="describedBy"
        v-bind="{ ...comboboxAttrs, ...controlAttrs() }"
        @input="onInput"
        v-on="comboboxListeners"
        @pointerdown="onFieldPointerDown"
        @focus="onFocus"
        @blur="onBlur"
      />
      <span v-if="slots.trailingIcon" :class="styles.trailingIcon" aria-hidden="true">
        <slot name="trailingIcon" />
      </span>
      <!-- chips: the action sits on the first 28px row, so it never makes the box taller -->
      <span v-if="slots.chips && slots.endAdornment" :class="styles.chipsEnd"><slot name="endAdornment" /></span>
      <slot v-else name="endAdornment" />
      <div v-if="slots.endSegment" :class="styles.endSegment"><slot name="endSegment" /></div>
    </div>

    <!-- Figma "Footer Hint Text" — always rendered so it acts as a polite
         live region: a message that appears later is announced. -->
    <FieldHintText
      :id="footerId"
      :class="styles.footer"
      :state="disabled ? 'disabled' : state"
      :hint="footerText"
      :info="infoNote"
      :icon-props="iconProps"
    />
  </div>
</template>
