<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon/Icon.vue';
import BareTextArea from '../BareTextArea/BareTextArea.vue';
import Divider from '../Divider/Divider.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import styles from '@orvain/styles/components/TextArea/TextArea.module.css';
import { useInputAttrs } from '../../internal/useInputAttrs';

export type TextAreaState = 'default' | 'error' | 'success' | 'readonly';

/** Rows an empty field holds by default (about the old 120px box), and the most it grows to. */
const DEFAULT_MIN_ROWS = 4;
const DEFAULT_MAX_ROWS = 10;
/** A compact field starts at one line. */
const COMPACT_MIN_ROWS = 1;
const COMPACT_MAX_ROWS = 6;

/**
 * Figma "Version" axis. Every version now draws the same field and grows with its
 * text; `v1`–`v4` are kept so existing code keeps working (`data-variant` still
 * reflects it).
 */
export type TextAreaVariant = 'v1' | 'v2' | 'v3' | 'v4';
/** Field corner radius in px: `16` (Figma's field, default) or `20` (the composer cards). */
export type TextAreaRadius = 16 | 20;

export interface TextAreaProps {
  /** Figma "State" axis: drives the line colour and which footer message shows.
   *  Hover and focus are CSS-driven on top of it. */
  state?: TextAreaState;
  /** Figma "Version" axis — see `TextAreaVariant`. */
  variant?: TextAreaVariant;
  /** Figma "Pill" axis — 24px corners and the pill start inset. */
  pill?: boolean;
  /** Field corner radius: `16` (default) or `20`, the radius of the prompt and composer cards. `pill` wins. */
  radius?: TextAreaRadius;
  /** A small field that sits inside another surface (a feedback well, a sentence):
   *  it grows from one line, with 10px corners, tighter padding and a toolbar
   *  row without its hairline. */
  compact?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field. */
  shadow?: boolean;
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the red asterisk; suppresses (Optional).
   *  Also sets the native `required` attribute on the textarea. */
  required?: boolean;
  /** Renders the muted "(Optional)" suffix when `required` is false. */
  optional?: boolean;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  /** Header hint line below the title. */
  hint?: string;
  /** Neutral text under the field. Shown when `state` is `default` (or `readonly`). */
  helperText?: string;
  /** Error text under the field. Shown when `state` is `error`. */
  errorText?: string;
  /** Success text under the field. Shown when `state` is `success`. */
  successText?: string;
  /** Footer message under the field, in any state; `helperText` / `errorText` /
   *  `successText` win in their own state. */
  message?: string;
  /** Footer info note (right-aligned). */
  infoNote?: string;
  /** Maximum character count: a hard cap, and the limit of the "n / max" counter. */
  maxLength?: number;
  /** Hide the counter even when `maxLength` is set. */
  hideCounter?: boolean;
  /** @deprecated No effect: the field has no drag handle any more, it grows with its text. */
  hideResizeHandle?: boolean;
  /** Disabled state — grey fill, no line, faint text. */
  disabled?: boolean;
  /** Read-only: the value shows and can be selected and copied, not edited. Same as `state="readonly"`. */
  readOnly?: boolean;
  /** Native textarea value (v-model). Leave unbound for an uncontrolled field. */
  modelValue?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Native textarea placeholder. */
  placeholder?: string;
  /** Native textarea id. */
  id?: string;
  /** Rows the empty field holds (same as `minRows`). */
  rows?: number;
  /** Text rows the empty field holds; it grows with its text from there. Default 4 (1 when `compact`). */
  minRows?: number;
  /** The most text rows it grows to before it scrolls. Default 10 (6 when `compact`). */
  maxRows?: number;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon).
   *  @example <TextArea :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<TextAreaProps>(), {
  state: 'default',
  variant: 'v1',
  pill: false,
  radius: 16,
  compact: false,
  shadow: false,
  required: false,
  optional: true,
  showLabelInfo: true,
  labelInfoFancy: false,
  hideCounter: false,
  hideResizeHandle: false,
  disabled: false,
  readOnly: false,
  modelValue: undefined,
  defaultValue: undefined,
});

const slots = defineSlots<{
  /** A row at the bottom of the field, under a hairline (formatting buttons, a count). */
  toolbar?(): unknown;
  /** A row at the bottom of the field without a hairline, after the toolbar: the
   *  prompt box's tools (attach, model pills, send). Wraps when narrow. */
  footer?(): unknown;
}>();

// React spreads `...rest` onto the native control; route aria-* / name /
// autocomplete there too (e.g. `<FormField>`'s aria-describedby), keep class,
// style, data-* and listeners on the root.
defineOptions({ inheritAttrs: false });
const { controlAttrs, rootAttrs } = useInputAttrs();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
}>();

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-ta`);
const messageId = computed(() => `${inputId.value}-msg`);
const hintId = computed(() => `${inputId.value}-hint`);

const isError = computed(() => props.state === 'error');
const isSuccess = computed(() => props.state === 'success');
const isReadOnly = computed(() => props.state === 'readonly' || props.readOnly);
const showHeader = computed(() => !!props.label);
const footerText = computed(() =>
  isError.value
    ? (props.errorText ?? props.message)
    : isSuccess.value
      ? (props.successText ?? props.message)
      : (props.helperText ?? props.message),
);
const hintState = computed(() =>
  props.disabled ? 'disabled' : isError.value ? 'error' : isSuccess.value ? 'success' : 'default',
);
const showCounter = computed(() => !props.hideCounter && typeof props.maxLength === 'number');

const lo = computed(
  () =>
    props.minRows ??
    props.rows ??
    Math.min(props.compact ? COMPACT_MIN_ROWS : DEFAULT_MIN_ROWS, props.maxRows ?? Infinity),
);
const hi = computed(() =>
  Math.max(props.maxRows ?? (props.compact ? COMPACT_MAX_ROWS : DEFAULT_MAX_ROWS), lo.value),
);

const bare = ref<InstanceType<typeof BareTextArea> | null>(null);
const textareaEl = computed<HTMLTextAreaElement | null>(() => (bare.value?.area as HTMLTextAreaElement | null | undefined) ?? null);
defineExpose({ focus: () => bare.value?.focus(), area: textareaEl });

function onText(next: string) {
  emit('update:modelValue', next);
  emit('valueChange', next);
}

/**
 * Pointer focus and keyboard focus draw the same ring; `.active` (pointer) and
 * `.focusedRing` (keyboard) are the JS hooks, and `data-interaction` tells them
 * apart for hosts. `pointerDownRef` captures the modality right before `focus`.
 */
const pointerDownRef = ref(false);
const isFocused = ref(false);
const focusedViaPointer = ref(false);

function onAreaPointerDown() {
  pointerDownRef.value = true;
}
/** The box is taller than the text: a click on its padding, the counter or a
 *  row's empty space still focuses the textarea (as a pointer focus). */
function onFieldPointerDown(e: PointerEvent) {
  const t = e.target as HTMLElement;
  if (props.disabled || t === textareaEl.value || t.closest('button, a, input, select, textarea, [tabindex]')) return;
  e.preventDefault();
  pointerDownRef.value = true;
  bare.value?.focus();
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

const describedBy = computed(() => {
  const ids: string[] = [];
  if (showHeader.value && props.hint) ids.push(hintId.value);
  if (footerText.value) ids.push(messageId.value);
  return ids.length ? ids.join(' ') : undefined;
});

const rootClass = computed(() =>
  clsx(
    styles.root,
    isError.value && styles.error,
    isSuccess.value && styles.success,
    isReadOnly.value && !props.disabled && styles.readOnly,
    props.pill && styles.pill,
    props.radius === 20 && styles.radius20,
    props.compact && styles.compact,
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
  ),
);
</script>

<template>
  <div
    v-bind="rootAttrs()"
    :class="rootClass"
    :aria-disabled="disabled || undefined"
    :data-state="state"
    :data-variant="variant"
    :data-pill="pill || undefined"
    :data-radius="radius === 16 ? undefined : radius"
    :data-compact="compact || undefined"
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
      :hint="hint"
      :hint-id="hintId"
      :icon-props="iconProps"
    />

    <div :class="fieldClass" data-field-box="" @pointerdown="onFieldPointerDown">
      <BareTextArea
        :id="inputId"
        ref="bare"
        :class="styles.box"
        :min-rows="lo"
        :max-rows="hi"
        :max-length="maxLength"
        :counter="showCounter"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="isReadOnly"
        :required="required"
        :model-value="modelValue"
        :default-value="defaultValue"
        :aria-invalid="isError || undefined"
        :aria-describedby="describedBy"
        v-bind="controlAttrs()"
        @update:model-value="onText"
        @focus="onFocus"
        @blur="onBlur"
        @pointerdown="onAreaPointerDown"
      />

      <Divider v-if="slots.toolbar && !compact" tone="default" />
      <div v-if="slots.toolbar" :class="styles.toolbar">
        <slot name="toolbar" />
      </div>
      <div v-if="slots.footer" :class="styles.footerRow">
        <slot name="footer" />
      </div>
    </div>

    <!-- Figma "Footer Hint Text" — always rendered so it acts as a polite
         live region: a message that appears later is announced. -->
    <FieldHintText
      :id="messageId"
      :class="styles.footer"
      :state="hintState"
      :hint="footerText"
      :info="infoNote"
      :icon-props="iconProps"
    />
  </div>
</template>
