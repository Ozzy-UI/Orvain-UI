<script setup lang="ts">
import { computed, ref, useId, useSlots, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import styles from '@orvain/styles/components/Input/Input.module.css';
import { useInputAttrs } from '../../internal/useInputAttrs';

export type InputState = 'default' | 'error' | 'success';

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
  /** Header hint line below the title (Figma "Hint Text"). Linked to the
   *  input via `aria-describedby`. */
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
  /** Native input placeholder. */
  placeholder?: string;
  /** Native input id. */
  id?: string;
  /** Native input type. */
  type?: string;
  /** Native input maxlength. */
  maxlength?: number;
}

const props = withDefaults(defineProps<InputProps>(), {
  required: false,
  optional: true,
  state: 'default',
  pill: false,
  shadow: false,
  disabled: false,
  readOnly: false,
  showLabelInfo: false,
  labelInfoFancy: false,
  modelValue: '',
  type: 'text',
});

// React spreads `...rest` onto the native control; route aria-* / name /
// autocomplete there too (e.g. `<FormField>`'s aria-describedby), keep class,
// style, data-* and listeners on the root.
defineOptions({ inheritAttrs: false });
const { controlAttrs, rootAttrs } = useInputAttrs();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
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
}>();

const slots = useSlots();

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-ti`);
const footerId = computed(() => `${inputId.value}-footer`);
const hintId = computed(() => `${inputId.value}-hint`);
const showHeader = computed(() => !!props.label);

const isError = computed(() => props.state === 'error');
const isSuccess = computed(() => props.state === 'success');
const footerText = computed(() =>
  isError.value ? props.errorText : isSuccess.value ? props.successText : props.helperText,
);
const describedBy = computed(
  () =>
    [showHeader.value && props.hint ? hintId.value : null, footerText.value ? footerId.value : null]
      .filter(Boolean)
      .join(' ') || undefined,
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    isError.value && styles.error,
    isSuccess.value && styles.success,
    props.pill && styles.pill,
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
    props.readOnly && !props.disabled && styles.readonly,
  ),
);

const inputRef = ref<HTMLInputElement | null>(null);

defineExpose({ focus: () => inputRef.value?.focus() });

function onInput(event: Event) {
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

const fieldClass = computed(() =>
  clsx(styles.field, isActiveState.value && styles.active, isFocusedState.value && styles.focusedRing),
);
</script>

<template>
  <div
    v-bind="rootAttrs()"
    :class="rootClass"
    :aria-disabled="disabled || undefined"
    :data-state="state"
    :data-pill="pill || undefined"
    :data-shadow="shadow || undefined"
    :data-interaction="interactionState"
  >
    <div v-if="showHeader" :class="styles.header">
      <div :class="styles.headerRow">
        <!-- "(Optional)" sits inside the label so it is part of the input's accessible name. -->
        <label :for="inputId" :class="styles.title"
          >{{ label }}<span v-if="!required && optional" :class="styles.optional">(Optional)</span></label
        >
        <span v-if="required" :class="styles.required" aria-hidden="true">*</span>
        <span v-if="showLabelInfo" :class="[styles.headerInfo, labelInfoFancy && styles.headerInfoFancy]" aria-hidden="true">
          <IconBase :icon="iconInfoCircle" :size="16" v-bind="iconProps ?? {}" />
        </span>
      </div>
      <p v-if="hint" :id="hintId" :class="styles.hint">{{ hint }}</p>
    </div>

    <div :class="fieldClass" @pointerdown="onFieldAreaPointerDown">
      <span v-if="slots.leadingIcon" :class="styles.leadingIcon" aria-hidden="true">
        <slot name="leadingIcon" />
      </span>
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
        v-bind="controlAttrs()"
        @input="onInput"
        @pointerdown="onFieldPointerDown"
        @focus="onFocus"
        @blur="onBlur"
      />
      <span v-if="slots.trailingIcon" :class="styles.trailingIcon" aria-hidden="true">
        <slot name="trailingIcon" />
      </span>
      <slot name="endAdornment" />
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
