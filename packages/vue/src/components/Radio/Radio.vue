<script lang="ts">
/** Shared by every Radio instance: puts a controlled radio's native `checked`
 *  back to the state its owner holds. */
const restoreChecked = new WeakMap<HTMLInputElement, () => void>();
const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
</script>

<script setup lang="ts">
import { computed, inject, nextTick, ref, useAttrs, useId, useSlots, watchEffect, type StyleValue } from 'vue';
import { clsx } from 'clsx';
import { RADIO_GROUP_KEY } from '../RadioGroup/context';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import styles from '@orvain/styles/components/Radio/Radio.module.css';

/** Mark size: `16` is the Figma radio (a 16px circle in a 20px box, default); `18` is the
 *  blocks' filled mark (an 18px circle, 1.5px ring, a 7px dot that scales in when chosen). */
export type RadioSize = 16 | 18;

/** Click area around the circle: `default` overhangs the slot to 24px; `container` stretches
 *  the input over the nearest positioned ancestor (a selectable card: RadioCard). */
export type RadioHitArea = 'default' | 'container';

/** Side of the circle the `label` sits on. */
export type RadioLabelPlacement = 'start' | 'end';

export interface RadioProps {
  /** Mark size. `16` (default) draws the Figma radio; `18` draws the blocks' filled mark:
   *  an 18×18 box, a 1.5px ring, and when chosen a solid fill with a 7px dot. `shadow` is
   *  ignored at 18. */
  size?: RadioSize;
  /** Draw only the mark: `aria-hidden` spans, no input, no focus. For a row or card that
   *  carries `role="radio"` / `role="menuitemradio"` itself. State comes from `checked`,
   *  `disabled`, `invalid` and `readOnly`; hover and press follow the nearest `[role="radio"]` /
   *  `[role="menuitemradio"]` ancestor (none while it is `aria-disabled="true"`). Default `false`. */
  decorative?: boolean;
  /** Controlled checked state (use with `update:checked` via v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state — ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — elevated inner shape: a 13×13 disc when Resting,
   *  or a 10×10 floating dot when Active (both carry the drop shadow). */
  shadow?: boolean;
  /** Error state (a required choice left empty): the text fields' error ring on the
   *  unchosen circle (aria-invalid belongs to the radiogroup, not a radio: pair it
   *  with `errorText` or a RadioGroup `errorText`). Not in Figma. */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the `label` (a FieldHintText, as on the text fields). Marks the radio
   *  `invalid` and joins `aria-describedby`. Shown only with a `label`. The `errorText` slot overrides it. */
  errorText?: string;
  /** Red asterisk after the `label` (FieldLabel); also sets `required` on the input. */
  required?: boolean;
  /** Muted "(Optional)" after the `label` (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** Read-only: the read-only surface, stays focusable, but is never selected by a click,
   *  Space or the arrow keys. Code only. */
  readOnly?: boolean;
  /** `container` makes the nearest positioned ancestor (a card) the click target. Code only. */
  hitArea?: RadioHitArea;
  /** Text beside the circle, wired as a `<label>` (clicking it selects). As Checkbox's `label`.
   *  The `label` slot overrides it. */
  label?: string;
  /** Which side of the circle the `label` sits on. Default `end` (circle, then label). */
  labelPlacement?: RadioLabelPlacement;
  /** A secondary line under the `label` (FieldLabel's hint line), linked through
   *  `aria-describedby`. The `description` slot overrides it. */
  description?: string;
  disabled?: boolean;
  name?: string;
  value?: string | number;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  id?: string;
}

const props = withDefaults(defineProps<RadioProps>(), {
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so an
  // uncontrolled radio falls back to `defaultChecked`.
  checked: undefined,
  defaultChecked: false,
  brand: false,
  shadow: false,
  invalid: false,
  error: false,
  errorText: undefined,
  required: false,
  optional: false,
  readOnly: false,
  hitArea: 'default',
  label: undefined,
  labelPlacement: 'end',
  description: undefined,
  disabled: false,
  size: 16,
  decorative: false,
});
defineSlots<{
  /** Rich label content; overrides the `label` prop. */
  label?(): unknown;
  /** Rich description content; overrides the `description` prop. */
  description?(): unknown;
  /** Rich error message; overrides the `errorText` prop. */
  errorText?(): unknown;
}>();
const slots = useSlots();
// As React: `class` and `style` style the root; every other attr lands on the input.
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
const rootClass = computed(() => attrs.class as string | undefined);
const rootStyle = computed(() => attrs.style as StyleValue);
const inputAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== 'class' && k !== 'style'));

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
}>();

// Inside a <RadioGroup>, a radio with a `value` reads its name, checked state
// and disabled flag from the group, and reports its selection back to it; the
// group's read-only, error and required flags reach every radio inside it.
const group = inject(RADIO_GROUP_KEY, null);
const inGroup = computed(() => group != null && props.value !== undefined);
const isChecked = computed(() =>
  group != null && props.value !== undefined
    ? group.value.value === String(props.value)
    : (props.checked ?? props.defaultChecked),
);
const isDisabled = computed(() => props.disabled || (group?.disabled.value ?? false));
const isReadOnly = computed(() => props.readOnly || (group?.readOnly?.value ?? false));
const isRequired = computed(() => props.required || (group?.required?.value ?? false));

const hasLabel = computed(() => !props.decorative && (props.label != null || !!slots.label));
const hasDescription = computed(() => props.description != null || !!slots.description);
const hasError = computed(() => props.errorText != null || !!slots.errorText);
const isInvalid = computed(
  () => props.invalid || props.error || hasError.value || (group?.invalid?.value ?? false),
);
const generatedId = useId();
const inputId = computed(() => props.id ?? (hasLabel.value ? `orvain-radio-${generatedId}` : undefined));
const descriptionId = computed(() =>
  hasLabel.value && hasDescription.value ? `${inputId.value}-description` : undefined,
);
const errorId = computed(() => (hasLabel.value && hasError.value ? `${inputId.value}-error` : undefined));
const describedBy = computed(
  () => [props.ariaDescribedby, descriptionId.value, errorId.value].filter(Boolean).join(' ') || undefined,
);

// Checked state owned by a parent (a `checked` prop or the group's value).
// Only then does a native click have to be undone when the owner keeps its state.
const controlled = computed(() => inGroup.value || props.checked !== undefined);
const inputRef = ref<HTMLInputElement | null>(null);
watchEffect((onCleanup) => {
  const input = inputRef.value;
  if (!input || !controlled.value) return;
  restoreChecked.set(input, () => {
    input.checked = isChecked.value;
  });
  onCleanup(() => restoreChecked.delete(input));
});

/* Read-only stays in the tab order but is never selected: a cancelled click
   puts the native check back where it was. */
function onClick(event: MouseEvent) {
  if (!isReadOnly.value) return;
  event.preventDefault();
  // Some engines only restore the clicked radio; owned radios show their owner's state again.
  restoreGroup(event.target as HTMLInputElement);
}

function restoreGroup(target: HTMLInputElement) {
  const scope = target.form ?? target.ownerDocument;
  const selector = `input[type="radio"][name=${JSON.stringify(target.name)}]`;
  void nextTick(() => {
    const radios = target.name ? [...scope.querySelectorAll<HTMLInputElement>(selector)] : [];
    if (!radios.includes(target)) radios.push(target);
    for (const radio of radios) restoreChecked.get(radio)?.();
  });
}

/* The arrow keys would move the selection to the next radio. */
function onKeydown(event: KeyboardEvent) {
  if (isReadOnly.value && ARROW_KEYS.has(event.key)) event.preventDefault();
}

function onChange(event: Event) {
  if (isReadOnly.value) return;
  const target = event.target as HTMLInputElement;
  emit('update:checked', target.checked);
  emit('checkedChange', target.checked);
  emit('change', event);
  if (group != null && props.value !== undefined && target.checked) {
    group.select(String(props.value));
  }
  // Like a React controlled input: once the owner has had its chance to update,
  // the clicked radio and the same-name radio the browser unchecked show the
  // owner's state again, so a parent that keeps its value keeps what is shown.
  restoreGroup(target);
}

// In a RadioGroup every radio shares the group's name.
const inputName = computed(() => (inGroup.value && group != null ? group.name.value : props.name));

const rootData = computed(() => ({
  'data-brand': props.brand || undefined,
  'data-shadow': props.shadow || undefined,
  'data-size': props.size === 18 ? '18' : undefined,
  'data-invalid': isInvalid.value || undefined,
  'data-readonly': isReadOnly.value || undefined,
  'data-hit-area': props.hitArea !== 'default' ? props.hitArea : undefined,
}));
</script>

<template>
  <span
    v-if="decorative"
    :class="clsx(styles.root, rootClass)"
    :style="rootStyle"
    aria-hidden="true"
    data-decorative="true"
    :data-checked="(checked ?? defaultChecked) || undefined"
    :data-disabled="isDisabled || undefined"
    v-bind="rootData"
  >
    <span :class="styles.box" />
    <span :class="styles.inner" />
    <span :class="styles.dot" />
  </span>
  <div
    v-else-if="hasLabel"
    :class="clsx(styles.field, rootClass)"
    :style="rootStyle"
    :data-label-placement="labelPlacement"
    :data-disabled="isDisabled || undefined"
  >
    <span :class="styles.root" v-bind="rootData">
      <input
        :id="inputId"
        ref="inputRef"
        type="radio"
        :class="styles.input"
        :checked="isChecked"
        :disabled="isDisabled || undefined"
        :required="isRequired || undefined"
        :name="inputName"
        :value="value"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="describedBy"
        v-bind="inputAttrs()"
        @click="onClick"
        @keydown="onKeydown"
        @change="onChange"
      />
      <span :class="styles.box" aria-hidden="true" />
      <span :class="styles.inner" aria-hidden="true" />
      <span :class="styles.dot" aria-hidden="true" />
    </span>
    <div :class="styles.fieldText">
      <FieldLabel
        :html-for="inputId"
        :required="isRequired"
        :optional="optional"
        v-bind="optionalText != null ? { optionalText } : {}"
        :hint-id="descriptionId"
      >
        <template #label><slot name="label">{{ label }}</slot></template>
        <template v-if="hasDescription" #hint><slot name="description">{{ description }}</slot></template>
      </FieldLabel>
      <FieldHintText v-if="hasError" :id="errorId" state="error">
        <template #hint><slot name="errorText">{{ errorText }}</slot></template>
      </FieldHintText>
    </div>
  </div>
  <span
    v-else
    :class="clsx(styles.root, rootClass)"
    :style="rootStyle"
    v-bind="rootData"
  >
    <input
      :id="inputId"
      ref="inputRef"
      type="radio"
      :class="styles.input"
      :checked="isChecked"
      :disabled="isDisabled || undefined"
      :required="isRequired || undefined"
      :name="inputName"
      :value="value"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="describedBy"
      v-bind="inputAttrs()"
      @click="onClick"
      @keydown="onKeydown"
      @change="onChange"
    />
    <span :class="styles.box" aria-hidden="true" />
    <span :class="styles.inner" aria-hidden="true" />
    <span :class="styles.dot" aria-hidden="true" />
  </span>
</template>
