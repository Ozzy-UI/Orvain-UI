<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import styles from '@orvain/styles/components/TextArea/TextArea.module.css';
import { useInputAttrs } from '../../internal/useInputAttrs';
import { useControllableState } from '../../internal/useControllableState';

export type TextAreaState = 'default' | 'error' | 'readonly';

/** Figma field height — the floor for the drag-to-resize handle. */
const MIN_FIELD_HEIGHT = 120;

/**
 * Figma "Version" axis — v1 is the current single-line-height field
 * (Figma "Text Area [1.0]"). v4 ("Text Area [4.0]") adds a live
 * character counter, auto-resize-to-content, and a bottom toolbar slot.
 * v2/v3 are reserved for their own Figma frames and currently render
 * identically to v1 until those frames are specified.
 */
export type TextAreaVariant = 'v1' | 'v2' | 'v3' | 'v4';

export interface TextAreaProps {
  /** Figma "State" axis — runtime variants. Visual hover/active/focused
   *  states are CSS-driven on top of this. */
  state?: TextAreaState;
  /** Figma "Version" axis — see `TextAreaVariant`. */
  variant?: TextAreaVariant;
  /** Figma "Pill" axis — bumps the field radius to 24px (--lg) and the
   *  left padding to 23px. */
  pill?: boolean;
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
  /** Header hint line below the title. */
  hint?: string;
  /** Footer message — left of the info note. Shown when set. */
  message?: string;
  /** Footer info note (right-aligned). */
  infoNote?: string;
  /** Maximum character count — used to render the "{used}/{max}" counter. */
  maxLength?: number;
  /** Hide the counter even when `maxLength` is set. */
  hideCounter?: boolean;
  /** Hide the resize handle in the Count row. When shown, the Figma glyph
   *  is a real drag handle: dragging it resizes the field vertically
   *  (minimum 120px). */
  hideResizeHandle?: boolean;
  /** Disabled state. */
  disabled?: boolean;
  /** Native textarea value (v-model). Leave unbound for an uncontrolled field. */
  modelValue?: string;
  /** Native textarea placeholder. */
  placeholder?: string;
  /** Native textarea id. */
  id?: string;
  /** Visible rows hint for the underlying <textarea>. */
  rows?: number;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon).
   *  @example <TextArea :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<TextAreaProps>(), {
  state: 'default',
  variant: 'v1',
  pill: false,
  shadow: false,
  required: false,
  optional: true,
  showLabelInfo: true,
  hideCounter: false,
  hideResizeHandle: false,
  disabled: false,
  modelValue: undefined,
});

defineSlots<{
  /** `v4`: the toolbar row under the field. */
  toolbar?(): unknown;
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
const countId = computed(() => `${inputId.value}-count`);

const isError = computed(() => props.state === 'error');
const isReadOnly = computed(() => props.state === 'readonly');
const isV4 = computed(() => props.variant === 'v4');
const showHeader = computed(() => !!props.label);

const showCounter = computed(
  () => !props.hideCounter && typeof props.maxLength === 'number',
);
const showCount = computed(() => showCounter.value || !props.hideResizeHandle);

const [text, setText] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: '',
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'TextArea modelValue',
});
const textareaEl = ref<HTMLTextAreaElement | null>(null);

// v4 auto-resize: grow the field to fit content. A DOM measurement
// (scrollHeight), so it's read only after the DOM has updated.
function resizeToContent() {
  if (!isV4.value) return;
  const el = textareaEl.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

watch(text, () => void nextTick(resizeToContent));
watch(isV4, () => void nextTick(resizeToContent));
onMounted(resizeToContent);
const currentLength = computed(() => text.value.length);
const atLimit = computed(
  () => showCounter.value && currentLength.value >= (props.maxLength as number),
);

/**
 * Figma ships two distinct focus visuals — "Active" (muted wash, no
 * ring) and "Focused" (white surface, full ring) — that a plain
 * `:focus-visible` can't distinguish, since browsers treat text fields
 * as focus-visible on click as well as keyboard. Active = focused via
 * pointer (Figma "Active" and "Typing" share the same look: bg .02,
 * #070707 border, no ring); Focused = focus arrived via keyboard
 * (ring — kept while typing so keyboard users always see focus).
 * `pointerDownRef` captures the input modality right before `focus`
 * fires.
 */
const pointerDownRef = ref(false);
const isFocused = ref(false);
const focusedViaPointer = ref(false);

function onFieldPointerDown() {
  pointerDownRef.value = true;
}
/** The field is taller than the text box: a click on its padding or the counter
 *  row should still focus the textarea (as a pointer focus, not Tab). The resize
 *  handle keeps its drag. */
function onFieldAreaPointerDown(e: PointerEvent) {
  const t = e.target as HTMLElement;
  if (
    props.disabled ||
    t === textareaEl.value ||
    t.closest('button, a, [data-resize-handle]')
  )
    return;
  e.preventDefault();
  pointerDownRef.value = true;
  textareaEl.value?.focus();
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

// The counter is described (read with the field, so the limit is
// announced) instead of a live region that speaks every keystroke.
const describedBy = computed(() => {
  const ids: string[] = [];
  if (showHeader.value && props.hint) ids.push(hintId.value);
  if (props.message) ids.push(messageId.value);
  if (showCounter.value) ids.push(countId.value);
  return ids.length ? ids.join(' ') : undefined;
});

/**
 * Resize handle — Figma draws a 12px glyph in the corner of every
 * state; here it is a real vertical drag handle (min 120px). Native
 * `resize: vertical` would put the browser's own grip in the very
 * corner (and Firefox draws its own glyph on top), so the Figma glyph
 * drives the height instead. Width always comes from the layout.
 */
const fieldEl = ref<HTMLDivElement | null>(null);
function onResizePointerDown(e: PointerEvent) {
  const field = fieldEl.value;
  // v4 sizes itself to its content, so the handle only resizes v1–v3.
  if (props.disabled || isV4.value || !field || e.button !== 0) return;
  e.preventDefault();
  const handle = e.currentTarget as HTMLElement;
  const startY = e.clientY;
  const startHeight = field.offsetHeight;
  handle.setPointerCapture(e.pointerId);
  const onMove = (ev: PointerEvent) => {
    const next = Math.max(MIN_FIELD_HEIGHT, startHeight + ev.clientY - startY);
    field.style.height = `${next}px`;
  };
  const onEnd = () => {
    handle.removeEventListener('pointermove', onMove);
    handle.removeEventListener('pointerup', onEnd);
    handle.removeEventListener('pointercancel', onEnd);
  };
  handle.addEventListener('pointermove', onMove);
  handle.addEventListener('pointerup', onEnd);
  handle.addEventListener('pointercancel', onEnd);
}

const rootClass = computed(() =>
  clsx(
    styles.root,
    isError.value && styles.error,
    isReadOnly.value && styles.readOnly,
    props.pill && styles.pill,
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
    isV4.value && styles.v4,
  ),
);

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement;
  setText(target.value);
  resizeToContent();
}
</script>

<template>
  <div
    v-bind="rootAttrs()"
    :class="rootClass"
    :aria-disabled="disabled || undefined"
    :data-state="state"
    :data-variant="variant"
    :data-pill="pill || undefined"
    :data-shadow="shadow || undefined"
    :data-interaction="interactionState"
  >
    <div v-if="showHeader" :class="styles.header">
      <div :class="styles.headerRow">
        <label :for="inputId" :class="styles.title">{{ label }}</label>
        <span v-if="required" :class="styles.required" aria-hidden="true">*</span>
        <span v-if="!required && optional" :class="styles.optional">(Optional)</span>
        <span v-if="showLabelInfo" :class="styles.headerInfo" aria-hidden="true">
          <IconBase :icon="iconInfoCircle" :size="16" v-bind="iconProps ?? {}" />
        </span>
      </div>
      <p v-if="hint" :id="hintId" :class="styles.hint">{{ hint }}</p>
    </div>

    <div ref="fieldEl" :class="fieldClass" @pointerdown="onFieldAreaPointerDown">
      <textarea
        :id="inputId"
        ref="textareaEl"
        :class="[styles.textarea, isV4 && styles.autoResize]"
        :placeholder="placeholder"
        :value="text"
        :disabled="disabled"
        :readonly="isReadOnly"
        :rows="rows"
        :maxlength="maxLength"
        :required="required"
        :aria-invalid="isError || undefined"
        :aria-describedby="describedBy"
        v-bind="controlAttrs()"
        @input="onInput"
        @pointerdown="onFieldPointerDown"
        @focus="onFocus"
        @blur="onBlur"
      />

      <div v-if="showCount" :class="styles.count">
        <p
          v-if="showCounter"
          :id="countId"
          :class="[styles.counter, atLimit && styles.counterLimit]"
        >
          {{ currentLength }}/{{ maxLength }}
        </p>
        <!-- Pointer-only affordance: keyboard users scroll the field. -->
        <span
          v-if="!hideResizeHandle"
          :class="styles.resizeHandle"
          data-resize-handle
          aria-hidden="true"
          @pointerdown="onResizePointerDown"
        >
          <!-- Figma "Resize" glyph — two 1px diagonal lines, butt caps. -->
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" focusable="false">
            <path d="M9.11 2L2 9.11M10 6.44L6.44 10" stroke="currentColor" />
          </svg>
        </span>
      </div>

      <div v-if="isV4 && $slots.toolbar" :class="styles.toolbar">
        <slot name="toolbar" />
      </div>
    </div>

    <!-- Figma "Footer Hint Text" — always rendered so it acts as a polite
         live region: an error that appears later is announced. -->
    <FieldHintText
      :id="messageId"
      :class="styles.footer"
      :state="disabled ? 'disabled' : isError ? 'error' : 'default'"
      :hint="message"
      :info="infoNote"
      :icon-props="iconProps"
    />
  </div>
</template>
