<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { useControllableState } from '../../internal/useControllableState';
import FormValue from '../../internal/FormValue.vue';
import { useFocusOut, useFormReset } from '../../internal/formField';
import { clsx } from 'clsx';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import Divider from '../Divider/Divider.vue';
import IconBase from '../Icon/IconBase.vue';
import { iconCheck } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import styles from '@orvain/styles/components/OtpInput/OtpInput.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enFormsOtpInput } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

export interface OtpInputProps {
  /** Form field name. Submits the code as one string (the cells joined; empty cells are skipped). */
  name?: string;
  /** Id of the `<form>` the field belongs to when it isn't inside it (native `form` attribute). */
  form?: string;
  /** Blocks a native form submit until every cell is filled (constraint validation). */
  required?: boolean;
  /** Uncontrolled initial code (when `modelValue` is unbound). */
  defaultValue?: string;
  /** Number of cells. Figma "prop6thField" toggles 5 ↔ 6; default 6. */
  length?: number;
  /**
   * Accepted characters. `'numeric'` (default, matches Figma): digits only, opens the
   * number pad on phones. `'alphanumeric'`: letters + digits (uppercased), text keyboard.
   */
  mode?: 'numeric' | 'alphanumeric';
  /** Figma "Error" states — error borders and footer; normal digit ink. */
  error?: boolean;
  /** Figma "Valid" state — green borders + a trailing check glyph.
   *  Ignored when `error` is set. */
  valid?: boolean;
  /** Figma "All Fields Disabled" — flat disabled surface, non-interactive. */
  disabled?: boolean;
  /**
   * Read-only state — values are shown and selectable but not editable.
   * Flat locked surface; unlike `disabled` cells stay focusable.
   */
  readOnly?: boolean;
  /** Figma "Pill" axis — rounds each cell to a full pill (9999px radius). */
  pill?: boolean;
  /** Figma "Shadow" axis — xs drop shadow on each cell. */
  shadow?: boolean;
  /** Accessible name of each cell, by position and total (default "Character n of N"). A numeric code can say "Digit n of N". */
  cellLabel?: (index: number, total: number) => string;
  /** Cell size in px: 52 (Figma, default) or 48 (compact, for cards and sign-in rows). */
  size?: 48 | 52;
  /** Draws a short dash after this many cells (3 for a 3-3 code). Decorative. */
  separatorAfter?: number;
  /** Bump to play one horizontal shake, e.g. when a code was refused. */
  shake?: number;
  /** A check is running: cells pulse in a wave, stay legible and take no input. */
  busy?: boolean;
  /** Visible label; hint becomes its header description when supplied. */
  label?: string;
  optional?: boolean;
  showLabelInfo?: boolean;
  labelInfoFancy?: boolean;
  helperText?: string;
  errorText?: string;
  successText?: string;
  /** Header hint with a label; legacy footer hint without a label. */
  hint?: string;
  /** Legacy alias for errorText, announced by the footer live region. */
  errorMessage?: string;
  /** Figma "footerHintText" boolean — shows/hides the footer row independently of `hint`. */
  showFooter?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <OtpInput :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(
  defineProps<
    OtpInputProps & {
      /** v-model: the current code string. Left unbound, the component owns it. */
      modelValue?: string;
    }
  >(),
  {
    length: 6,
    mode: 'numeric',
    error: false,
    valid: false,
    disabled: false,
    required: false,
    readOnly: false,
    pill: false,
    shadow: false,
    size: 52,
    shake: 0,
    busy: false,
    showFooter: true,
  },
);
const t = useMessages(enFormsOtpInput);
const { ariaLabel } = useAriaLabel(() => t('forms.otpInput.label'));

/** Cells take no input while read-only or while a check is running. */
const locked = computed(() => props.readOnly || props.busy);
const isValid = computed(() => props.valid && !props.error);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'complete', value: string): void;
  /** Focus left the whole field (not a move between its cells). */
  (e: 'blur', event: FocusEvent): void;
}>();

const [model, setModel, isControlled] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? '',
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'OtpInput modelValue',
});

/** Keep only the characters `mode` allows (uppercased) and clamp to `max` characters. */
function sanitize(raw: string, max: number): string {
  const pattern = props.mode === 'alphanumeric' ? /[^a-zA-Z0-9]/g : /[^0-9]/g;
  return raw.replace(pattern, '').toUpperCase().slice(0, max);
}

/** Build a fixed-length cell array from a raw string. */
function toChars(raw: string, length: number): string[] {
  const cells = Array<string>(length).fill('');
  const clean = sanitize(raw, length);
  for (let i = 0; i < clean.length; i += 1) cells[i] = clean.charAt(i);
  return cells;
}

const chars = ref<string[]>(toChars(model.value, props.length));

// Re-sync when the model, length or mode changes from outside.
watch(
  () => model.value,
  (v) => {
    if (v !== chars.value.join('')) chars.value = toChars(v, props.length);
  },
);
watch(
  () => [props.length, props.mode] as const,
  ([len]) => {
    chars.value = toChars(chars.value.join(''), len);
  },
);

const generatedId = useId();
const hintId = computed(() => `${generatedId}-otp-hint`);
const labelId = `${generatedId}-otp-label`;
const firstCellId = `${generatedId}-otp-first`;
const headerHintId = `${generatedId}-otp-header-hint`;
const helper = computed(() => props.helperText ?? (props.label ? undefined : props.hint));
const message = computed(() => props.error
  ? (props.errorText ?? props.errorMessage ?? helper.value)
  : isValid.value ? (props.successText ?? helper.value) : helper.value);
const footerState = computed(() => props.disabled ? 'disabled' : props.error ? 'error' : isValid.value ? 'success' : 'default');
const hasFooter = computed(() => props.showFooter && Boolean(message.value));
const describedBy = computed(() => [props.label && props.hint ? headerHintId : undefined, hasFooter.value ? hintId.value : undefined].filter(Boolean).join(' ') || undefined);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.error && styles.error,
    isValid.value && styles.valid,
    props.pill && styles.pill,
    props.shadow && styles.shadow,
    props.size === 48 && styles.size48,
    props.busy && styles.busy,
    props.disabled && styles.disabled,
    props.readOnly && !props.disabled && styles.readOnly,
  ),
);

const inputs = ref<Array<HTMLInputElement | null>>([]);
function setInput(el: Element | null, i: number) {
  inputs.value[i] = el as HTMLInputElement | null;
}

function focusCell(i: number) {
  const target = inputs.value[Math.max(0, Math.min(i, props.length - 1))];
  target?.focus();
  target?.select();
}

// Fire `complete` on the false→true edge only. Without this guard, typing a
// full code, arrowing back to fix a typo and retyping one cell emits
// `complete` a second time — double-submission of a one-time code.
let wasComplete = false;

const rootRef = ref<HTMLDivElement | null>(null);
watch(
  () => props.shake,
  (n) => {
    const el = rootRef.value?.querySelector<HTMLElement>(`.${styles.cells}`);
    if (!n || !el) return;
    const cls = styles.shake!.split(' ');
    el.classList.remove(...cls);
    void el.offsetWidth;
    el.classList.add(...cls);
  },
);
defineExpose({
  focus: () =>
    focusCell(
      Math.max(
        0,
        chars.value.findIndex((c) => c === ''),
      ),
    ),
});
const focusOut = useFocusOut((event) => emit('blur', event));
useFormReset(
  rootRef,
  () => props.form,
  () => {
    if (isControlled.value) return;
    const initial = toChars(props.defaultValue ?? '', props.length);
    chars.value = initial;
    setModel(initial.join(''));
    wasComplete = initial.every((c) => c !== '');
  },
);
function commit(next: string[]) {
  chars.value = next;
  const str = next.join('');
  setModel(str);
  const nowComplete = next.every((c) => c !== '');
  if (nowComplete && !wasComplete) emit('complete', str);
  wasComplete = nowComplete;
}

function setChar(i: number, char: string) {
  const next = chars.value.slice();
  next[i] = char;
  commit(next);
}

/** Place `text` starting at `start`, one char per cell, then focus the next gap.
 *  A full-length code (paste / SMS autofill) always starts at cell 1. */
function distribute(start: number, text: string) {
  const from = sanitize(text, props.length).length >= props.length ? 0 : start;
  const clean = sanitize(text, props.length - from);
  if (!clean) return;
  const next = chars.value.slice();
  let i = from;
  for (const c of clean) {
    next[i] = c;
    i += 1;
  }
  commit(next);
  focusCell(i);
}

function onInput(i: number, event: Event) {
  if (locked.value || props.disabled) return;
  const target = event.target as HTMLInputElement;
  let raw = target.value;
  const prev = chars.value[i];
  // A single new key typed next to the old digit (Android "Unidentified" keys) keeps the new one.
  if (prev && raw.length === 2 && (raw.charAt(0) === prev || raw.charAt(1) === prev)) {
    raw = raw.charAt(0) === prev ? raw.charAt(1) : raw.charAt(0);
  }
  const clean = sanitize(raw, props.length - i);
  if (clean.length > 1) {
    distribute(i, clean);
    return;
  }
  setChar(i, clean);
  // Keep the DOM input in sync (it may hold a stale char after sanitising).
  target.value = clean;
  if (clean) focusCell(i + 1);
}

function onKeyDown(i: number, event: KeyboardEvent) {
  if (locked.value && (event.key === 'Backspace' || event.key === 'Delete')) {
    event.preventDefault();
    return;
  }
  // A printable key replaces the cell wherever the caret is, even after an existing digit.
  if (
    !locked.value &&
    event.key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();
    const c = sanitize(event.key, 1);
    if (c) {
      setChar(i, c);
      focusCell(i + 1);
    }
    return;
  }
  switch (event.key) {
    case 'Backspace':
      event.preventDefault();
      if (chars.value[i]) {
        setChar(i, '');
      } else if (i > 0) {
        setChar(i - 1, '');
        focusCell(i - 1);
      }
      break;
    case 'Delete':
      event.preventDefault();
      setChar(i, '');
      break;
    case 'ArrowLeft':
      event.preventDefault();
      focusCell(i - 1);
      break;
    case 'ArrowRight':
      event.preventDefault();
      focusCell(i + 1);
      break;
    case 'Home':
      event.preventDefault();
      focusCell(0);
      break;
    case 'End':
      event.preventDefault();
      focusCell(props.length - 1);
      break;
    default:
      break;
  }
}

function onPaste(i: number, event: Event) {
  event.preventDefault();
  if (locked.value) return;
  const dt = (event as { clipboardData?: { getData(type: string): string } | null }).clipboardData;
  distribute(i, dt?.getData('text') ?? '');
}

/** Typing starts at the first empty cell: a click further right would leave gaps. */
function onMouseDown(i: number, event: MouseEvent) {
  const first = chars.value.findIndex((c) => c === '');
  if (!props.disabled && !locked.value && first !== -1 && i > first) {
    event.preventDefault();
    focusCell(first);
  }
}

function onFocus(event: FocusEvent) {
  (event.target as HTMLInputElement).select();
}
</script>

<template>
  <div
    ref="rootRef"
    :class="rootClass"
    role="group"
    :aria-label="ariaLabel"
    :aria-labelledby="label ? labelId : undefined"
    :data-error="error || undefined"
    :data-valid="isValid || undefined"
    :data-pill="pill || undefined"
    :data-shadow="shadow || undefined"
    :data-disabled="disabled || undefined"
    :aria-busy="busy || undefined"
    v-on="focusOut"
  >
    <FieldLabel v-if="label" :class="styles.label" :label="label" :label-id="labelId"
      :html-for="firstCellId" :required="required" :optional="optional" :show-info="showLabelInfo"
      :info-fancy="labelInfoFancy" :hint="hint" :hint-id="headerHintId" :icon-props="iconProps" />
    <div :class="styles.cells">
      <template v-for="(char, i) in chars" :key="i">
        <Divider
          v-if="separatorAfter && i === separatorAfter"
          :class="styles.separator"
          orientation="horizontal" decorative
        />
        <input
          :id="i === 0 ? firstCellId : undefined"
          :ref="(el) => setInput(el as Element | null, i)"
          :class="styles.cell"
          type="text"
          :inputmode="mode === 'numeric' ? 'numeric' : 'text'"
          :pattern="mode === 'numeric' ? '[0-9]*' : undefined"
          :autocapitalize="mode === 'numeric' ? 'off' : 'characters'"
          :autocomplete="i === 0 ? 'one-time-code' : 'off'"
          :value="char"
          :disabled="disabled"
          :readonly="locked"
          :aria-label="cellLabel ? cellLabel(i + 1, length) : t('forms.otpInput.character', { index: i + 1, total: length })"
          :aria-invalid="error || undefined"
          :aria-required="required || undefined"
          :aria-describedby="describedBy"
          @input="onInput(i, $event)"
          @keydown="onKeyDown(i, $event)"
          @paste="onPaste(i, $event)"
          @mousedown="onMouseDown(i, $event)"
          @focus="onFocus"
        />
      </template>
      <span v-if="isValid" :class="styles.validIcon" aria-hidden="true">
        <IconBase :icon="iconCheck" :size="16" v-bind="iconProps ?? {}" />
      </span>
    </div>

    <FormValue
      :name="name"
      :form="form"
      :value="chars.join('')"
      :required="required"
      :complete="chars.every((c) => c !== '')"
      :disabled="disabled"
      @focus-request="
        focusCell(
          Math.max(
            0,
            chars.findIndex((c) => c === ''),
          ),
        )
      "
    />

    <FieldHintText v-if="showFooter" :id="hintId" :class="styles.footer"
      :state="footerState" :hint="message" :icon-props="iconProps" />

  </div>
</template>
