<script setup lang="ts">
import { computed, h, inject, onMounted, ref, useId, useSlots, watch, type FunctionalComponent } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Checkbox/Checkbox.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import { checkboxInputAttrsKey } from '../../internal/checkboxInputAttrs';
import FieldHintText from '../FieldHintText/FieldHintText.vue';

/** Box size in px: 16 (Figma, default) or 18 (the website blocks' box: radius 5.5, 1.5px ring). */
export type CheckboxSize = 16 | 18;

/** Click area around the box: `default` overhangs the slot to 24px; `large` is a 28px square (table cells);
 *  `container` stretches the input over the nearest positioned ancestor (a selectable card). */
export type CheckboxHitArea = 'default' | 'large' | 'container';

/** Side of the box the `label` sits on. */
export type CheckboxLabelPlacement = 'start' | 'end';

export interface CheckboxProps {
  /** Controlled checked state (use with `update:checked` via v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state — ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma appearance=Unspecified — mixed state, renders the minus glyph. */
  indeterminate?: boolean;
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — show the elevated 13×13 inner white tile on Resting. */
  shadow?: boolean;
  /** Error state (e.g. an unticked required consent box): red Resting border +
   *  `aria-invalid`. Pair with a message linked via `ariaDescribedby`
   *  (CheckboxWithLabel's `errorText` does both). Not in Figma. */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the `label` (a FieldHintText, as on the text fields). Marks the box
   *  `invalid` and joins `aria-describedby`. Shown only with a `label`. The `errorText` slot overrides it. */
  errorText?: string;
  /** Red asterisk after the `label` (FieldLabel); also sets `required` on the input. */
  required?: boolean;
  /** Muted "(Optional)" after the `label` (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** `round` draws a circle instead of the 4px-radius square (a done / reviewed tick). Default `square`. */
  shape?: 'square' | 'round';
  /** Green fill when checked, in place of the neutral (or `brand`) one. Not in Figma. */
  success?: boolean;
  /** Box size: 16 (default) or 18, the blocks' box (radius 5.5, 1.5px ring, a tick that draws in).
   *  At 18 the root is exactly 18×18. Code only. */
  size?: CheckboxSize;
  /** Draw only the mark: spans, `aria-hidden`, no input, no focus stop. For a row, card or menu
   *  item that carries `role="checkbox"` itself. The state comes from `checked`, `indeterminate`,
   *  `disabled` and `readOnly`; hover and press follow the nearest checkbox, menuitemcheckbox or option ancestor (a listbox row). Code only. */
  decorative?: boolean;
  /** Read-only: a dimmed fill, stays focusable and announces `aria-readonly`, but never toggles. Code only. */
  readOnly?: boolean;
  /** `large` makes the whole 28×28 cell the click target (a table's select column; pair with
   *  `indeterminate` for its tri-state header). Code only. */
  hitArea?: CheckboxHitArea;
  /** Text beside the box, wired as a `<label>` (clicking it toggles). Mirrors Switch's `label`.
   *  The `label` slot overrides it. */
  label?: string;
  /** Which side of the box the `label` sits on. Default `end` (box, then label). */
  labelPlacement?: CheckboxLabelPlacement;
  /** A secondary line under the `label` (FieldLabel's hint line), linked through `aria-describedby`. The `description` slot overrides it. */
  description?: string;
  disabled?: boolean;
  name?: string;
  value?: string | number;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  id?: string;
}

const props = withDefaults(defineProps<CheckboxProps>(), {
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so an
  // uncontrolled checkbox falls back to `defaultChecked`.
  checked: undefined,
  defaultChecked: false,
  indeterminate: false,
  brand: false,
  shadow: false,
  invalid: false,
  error: false,
  errorText: undefined,
  required: false,
  optional: false,
  shape: 'square',
  success: false,
  size: 16,
  decorative: false,
  readOnly: false,
  hitArea: 'default',
  label: undefined,
  labelPlacement: 'end',
  description: undefined,
  disabled: false,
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
const hasLabel = computed(() => !props.decorative && (props.label != null || !!slots.label));
const hasDescription = computed(() => props.description != null || !!slots.description);
const generatedId = useId();
const inputId = computed(() => props.id ?? (hasLabel.value ? `orvain-checkbox-${generatedId}` : undefined));
const descriptionId = computed(() =>
  hasLabel.value && hasDescription.value ? `${inputId.value}-description` : undefined,
);
const hasError = computed(() => props.errorText != null || !!slots.errorText);
const isInvalid = computed(() => props.invalid || props.error || hasError.value);
const errorId = computed(() => (hasLabel.value && hasError.value ? `${inputId.value}-error` : undefined));
const describedBy = computed(
  () => [props.ariaDescribedby, descriptionId.value, errorId.value].filter(Boolean).join(' ') || undefined,
);
const isOn = computed(() => props.checked ?? props.defaultChecked);
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
}>();

const inputEl = ref<HTMLInputElement | null>(null);
// Attrs a wrapper (CheckboxCard) forwards to the input, as React spreads them there.
const inputAttrs = inject(checkboxInputAttrsKey, null);
const inputAttrsObj = computed(() => inputAttrs?.value ?? {});

// Native indeterminate is a DOM-only property — sync it so CSS :indeterminate
// and assistive tech ("mixed") both reflect the prop. No aria-checked: ARIA in
// HTML disallows it on a native checkbox, and a static attribute goes stale
// ("mixed") once the user toggles the box.
function syncIndeterminate() {
  if (inputEl.value) {
    inputEl.value.indeterminate = props.indeterminate;
  }
}

onMounted(syncIndeterminate);
watch(() => props.indeterminate, syncIndeterminate);

/* Read-only stays in the tab order but never toggles. */
function onClick(event: MouseEvent) {
  if (props.readOnly) event.preventDefault();
}

function onChange(event: Event) {
  if (props.readOnly) return;
  const target = event.target as HTMLInputElement;
  emit('update:checked', target.checked);
  emit('checkedChange', target.checked);
  emit('change', event);
}

/* The glyphs, shared by the decorative mark and the input control.
   16: Figma's 12×12 tick (7×6px) and minus; stroke stays 1.6px on purpose: Figma's 0.8px
   renders as a sub-pixel smear at 1x and fails 3:1 non-text contrast.
   18: the blocks' 14px tick that draws in and a dash that grows from the centre. */
/* The 16px glyphs' stroke (checkbox.iconStrokeWidth) is set in CSS. */
const Glyphs: FunctionalComponent<{ size: CheckboxSize }> = (p) =>
  p.size === 18
    ? h('svg', { class: styles.glyph18, viewBox: '0 0 16 16', 'aria-hidden': 'true', focusable: 'false' }, [
        h('path', { class: styles.glyph18Check, pathLength: '1', d: 'M3.9 8.3l2.7 2.7 5.6-6' }),
        h('path', { class: styles.glyph18Dash, d: 'M4.6 8h6.8' }),
      ])
    : [
        h('svg', { class: styles.iconCheck, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': 'true', focusable: 'false' }, [
          h('path', {
            d: 'M2.5 6.6 L5.125 9 L9.5 3',
            stroke: 'currentColor',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          }),
        ]),
        h('svg', { class: styles.iconMinus, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': 'true', focusable: 'false' }, [
          h('line', { x1: '3', y1: '6', x2: '9', y2: '6', stroke: 'currentColor', 'stroke-linecap': 'round' }),
        ]),
      ];
Glyphs.props = ['size'];

const rootData = computed(() => ({
  'data-brand': props.brand || undefined,
  'data-shadow': props.shadow || undefined,
  'data-invalid': isInvalid.value || undefined,
  'data-shape': props.shape === 'round' ? 'round' : undefined,
  'data-success': props.success || undefined,
  'data-size': props.size === 18 ? '18' : undefined,
  'data-readonly': props.readOnly || undefined,
  'data-hit-area': props.hitArea !== 'default' ? props.hitArea : undefined,
}));
</script>

<template>
  <span
    v-if="decorative"
    :class="clsx(styles.root, $attrs.class as string)"
    v-bind="{ ...restAttrs(), ...rootData }"
    data-decorative="true"
    :data-checked="isOn && !indeterminate ? 'true' : undefined"
    :data-indeterminate="indeterminate || undefined"
    :data-disabled="disabled || undefined"
    aria-hidden="true"
  >
    <span :class="styles.box" />
    <span :class="styles.iconWrapper"><Glyphs :size="size" /></span>
  </span>
  <div
    v-else-if="hasLabel"
    :class="clsx(styles.field, $attrs.class as string)"
    :data-label-placement="labelPlacement"
    :data-disabled="disabled || undefined"
    v-bind="restAttrs()"
  >
    <span :class="styles.root" v-bind="rootData">
      <input
        :id="inputId"
        ref="inputEl"
        type="checkbox"
        :class="styles.input"
        :checked="checked ?? defaultChecked"
        :disabled="disabled || undefined"
        :required="required || undefined"
        :aria-invalid="isInvalid || undefined"
        :aria-readonly="readOnly || undefined"
        :name="name"
        :value="value"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="describedBy"
        v-bind="inputAttrsObj"
        @click="onClick"
        @change="onChange"
      />
      <span :class="styles.box" aria-hidden="true" />
      <span :class="styles.inner" aria-hidden="true" />
      <span :class="styles.iconWrapper" aria-hidden="true"><Glyphs :size="size" /></span>
    </span>
    <div :class="styles.fieldText">
      <FieldLabel
        :html-for="inputId"
        :required="required"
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
    :class="clsx(styles.root, $attrs.class as string)"
    v-bind="{ ...restAttrs(), ...rootData }"
  >
    <input
      :id="inputId"
      ref="inputEl"
      type="checkbox"
      :class="styles.input"
      :checked="checked ?? defaultChecked"
      :disabled="disabled || undefined"
      :required="required || undefined"
      :aria-invalid="isInvalid || undefined"
      :aria-readonly="readOnly || undefined"
      :name="name"
      :value="value"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="describedBy"
      v-bind="inputAttrsObj"
      @click="onClick"
      @change="onChange"
    />
    <span :class="styles.box" aria-hidden="true" />
    <span :class="styles.inner" aria-hidden="true" />
    <span :class="styles.iconWrapper" aria-hidden="true"><Glyphs :size="size" /></span>
  </span>
</template>

