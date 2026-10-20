<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import Checkbox from '../Checkbox/Checkbox.vue';
import type { CheckboxProps } from '../Checkbox/Checkbox.vue';
import styles from '@orvain/styles/components/CheckboxWithLabel/CheckboxWithLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export interface CheckboxWithLabelProps {
  /** Primary label text — Figma "editLabel". */
  label?: string;
  /** Parenthetical sublabel — Figma "editSubLabel". */
  subLabel?: string;
  /** Inline pill text rendered next to the sublabel (Figma "New"). */
  badge?: string;
  /** Description paragraph beneath the title — Figma "editDescription". */
  description?: string;
  /** Error message below the description. When set, the checkbox is marked
   *  `invalid` (red border + aria-invalid) and the message is linked through
   *  `aria-describedby`. Not in Figma — QA review (required consent boxes). */
  errorText?: string;
  /** Error state without a message — forwarded to the underlying Checkbox. */
  invalid?: boolean;
  /** Link label rendered under the description (Figma "Link Label"). */
  linkLabel?: string;
  /** When set, the link renders as an <a> with this href. */
  linkHref?: string;
  /** Figma "Right Checkbox?=Yes" — flips Checkbox to the right side. */
  rightCheckbox?: boolean;
  /** Controlled checked state (v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Mixed state — renders the minus glyph on the underlying Checkbox. */
  indeterminate?: boolean;
  /** Figma "Brand?=Yes" — recolour Active states with brand blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — show the elevated inner tile on Resting. */
  shadow?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string | number;
  id?: string;
  ariaLabelledby?: string;
  /** Overrides forwarded to the inner `<Checkbox>`.
   *  @example <CheckboxWithLabel :checkbox-props="{ shadow: true, disabled: true }" /> */
  checkboxProps?: Partial<CheckboxProps>;
}

const props = withDefaults(defineProps<CheckboxWithLabelProps>(), {
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so
  // controlled mode is only on when the parent binds the prop.
  checked: undefined,
  rightCheckbox: false,
  defaultChecked: false,
  indeterminate: false,
  brand: false,
  shadow: false,
  invalid: false,
  disabled: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
  (e: 'linkClick', event: MouseEvent): void;
}>();

const slots = defineSlots<{
  /** Overrides `label`. */
  label?(): unknown;
  /** Overrides `subLabel`. */
  subLabel?(): unknown;
  /** Overrides `badge`. */
  badge?(): unknown;
  /** Overrides `description`; still linked through `aria-describedby`. */
  description?(): unknown;
  /** Overrides `errorText`; still marks the checkbox invalid. */
  errorText?(): unknown;
  /** Overrides `linkLabel`. */
  linkLabel?(): unknown;
}>();

const hasDescription = computed(() => props.description != null || !!slots.description);
const hasError = computed(() => props.errorText != null || !!slots.errorText);

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-cbl`);
const descriptionId = computed(() =>
  hasDescription.value ? `${inputId.value}-description` : undefined,
);
const errorId = computed(() => (hasError.value ? `${inputId.value}-error` : undefined));
const describedBy = computed(
  () => [descriptionId.value, errorId.value].filter(Boolean).join(' ') || undefined,
);

// `exactOptionalPropertyTypes` forbids passing `undefined` to optional props,
// so build the bound prop bag conditionally and let v-bind drop absent keys.
const checkboxBindings = computed(() => {
  const bag: Record<string, unknown> = {
    id: inputId.value,
    defaultChecked: props.defaultChecked,
    indeterminate: props.indeterminate,
    brand: props.brand,
    shadow: props.shadow,
    invalid: props.invalid || hasError.value,
    disabled: props.disabled,
  };
  if (props.checked !== undefined) bag.checked = props.checked;
  if (props.name !== undefined) bag.name = props.name;
  if (props.value !== undefined) bag.value = props.value;
  if (ariaLabel.value !== undefined) bag['aria-label'] = ariaLabel.value;
  if (props.ariaLabelledby !== undefined) bag['aria-labelledby'] = props.ariaLabelledby;
  if (describedBy.value !== undefined) bag['aria-describedby'] = describedBy.value;
  return bag;
});

function onCheckboxUpdate(value: boolean) {
  emit('update:checked', value);
  emit('checkedChange', value);
}

function onCheckboxChange(event: Event) {
  emit('change', event);
}

function onLinkClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('linkClick', event);
}
</script>

<template>
  <div
    :class="clsx(styles.root, disabled && styles.disabled, ($attrs.class as string) || undefined)"
    :data-right-checkbox="rightCheckbox || undefined"
    :aria-disabled="disabled || undefined"
    v-bind="restAttrs()"
  >
    <span :class="styles.checkboxSlot">
      <Checkbox
        v-bind="{ ...(checkboxBindings), ...(checkboxProps ?? {}) }"
        @update:checked="onCheckboxUpdate"
        @change="onCheckboxChange"
      />
    </span>
    <div :class="styles.content">
      <div :class="styles.text">
        <!-- htmlFor ties the title row click → toggles checkbox via native
             label semantics. Description sits outside so clicks on body
             text don't double-toggle. -->
        <label :for="inputId" :class="styles.title">
          <span :class="styles.label"><slot name="label">{{ label }}</slot></span>
          <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel">
            <slot name="subLabel">{{ subLabel }}</slot>
          </span>
          <span v-if="badge != null || $slots.badge" :class="styles.badge">
            <slot name="badge">{{ badge }}</slot>
          </span>
        </label>
        <p v-if="hasDescription" :id="descriptionId" :class="styles.description">
          <slot name="description">{{ description }}</slot>
        </p>
        <p v-if="hasError" :id="errorId" :class="styles.errorText">
          <slot name="errorText">{{ errorText }}</slot>
        </p>
      </div>
      <template v-if="linkLabel != null || $slots.linkLabel">
        <!-- A disabled link is not a link (APG): render the same box as plain text. -->
        <span v-if="linkHref != null && disabled" :class="clsx(styles.link, styles.disabledLink)">
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </span>
        <a v-else-if="linkHref != null" :class="styles.link" :href="linkHref" @click="onLinkClick">
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </a>
        <button
          v-else
          type="button"
          :class="clsx(styles.link, disabled && styles.disabledLink)"
          :disabled="disabled || undefined"
          @click="onLinkClick"
        >
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </button>
      </template>
    </div>
  </div>
</template>
