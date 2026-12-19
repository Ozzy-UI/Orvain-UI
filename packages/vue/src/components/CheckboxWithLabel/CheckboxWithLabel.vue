<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import Checkbox from '../Checkbox/Checkbox.vue';
import FieldLabel from '../FieldLabel/FieldLabel.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import Badge from '../Badge/Badge.vue';
import Link from '../Link/Link.vue';
import type { CheckboxProps } from '../Checkbox/Checkbox.vue';
import styles from '@orvain/styles/components/CheckboxWithLabel/CheckboxWithLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export interface CheckboxWithLabelProps {
  /** Primary label text — Figma "editLabel". */
  label?: string;
  /** Parenthetical sublabel — Figma "editSubLabel". */
  subLabel?: string;
  /** Inline pill (a Badge, Figma "New") at the end of the title row. */
  badge?: string;
  /** Description beneath the title (FieldLabel's hint line) — Figma "editDescription". */
  description?: string;
  /** Error message below the description (a FieldHintText). When set, the checkbox is marked
   *  `invalid` (error border + aria-invalid) and the message is linked through
   *  `aria-describedby`. Not in Figma — QA review (required consent boxes). */
  errorText?: string;
  /** Error state without a message — forwarded to the underlying Checkbox. */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Red asterisk after the title (FieldLabel); also sets `required` on the input. */
  required?: boolean;
  /** Muted "(Optional)" after the title (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** Read-only: focusable, announces `aria-readonly`, never toggles. */
  readOnly?: boolean;
  /** Link (a standalone Link) rendered under the description (Figma "Link Label"). */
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
  /** `round` draws a circle instead of the 4px-radius square. Default `square`. */
  shape?: 'square' | 'round';
  /** Green fill when checked, in place of the neutral (or `brand`) one. Not in Figma. */
  success?: boolean;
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
  shape: undefined,
  success: false,
  shadow: false,
  invalid: false,
  error: false,
  required: false,
  optional: false,
  readOnly: false,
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
    success: props.success,
    shadow: props.shadow,
    invalid: props.invalid || props.error || hasError.value,
    required: props.required,
    readOnly: props.readOnly,
    disabled: props.disabled,
  };
  if (props.shape !== undefined) bag.shape = props.shape;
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
      <!-- The title is a <label for> (clicking it toggles); the description is
           FieldLabel's hint line, outside the <label>, so clicks on long body
           text don't toggle. -->
      <FieldLabel
        :class="styles.header"
        :html-for="inputId"
        :required="required"
        :optional="optional"
        v-bind="optionalText != null ? { optionalText } : {}"
        :hint-id="descriptionId"
      >
        <template #label
          ><slot name="label">{{ label }}</slot
          ><span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"
            ><slot name="subLabel">{{ subLabel }}</slot></span
          ></template
        >
        <template v-if="badge != null || $slots.badge" #action>
          <Badge :intent="disabled ? 'disabled' : 'brand'" appearance="lighter" size="2xs" pill>
            <slot name="badge">{{ badge }}</slot>
          </Badge>
        </template>
        <template v-if="hasDescription" #hint><slot name="description">{{ description }}</slot></template>
      </FieldLabel>
      <FieldHintText v-if="hasError" :id="errorId" state="error">
        <template #hint><slot name="errorText">{{ errorText }}</slot></template>
      </FieldHintText>
      <!-- A disabled link is not a link (APG): it renders as a disabled standalone Link (no href). -->
      <Link
        v-if="linkLabel != null || $slots.linkLabel"
        :class="styles.link"
        variant="standalone"
        tone="muted"
        underline="always"
        leading-icon="none"
        trailing-icon="none"
        :disabled="disabled"
        v-bind="linkHref != null && !disabled ? { href: linkHref } : {}"
        @click="onLinkClick"
      >
        <slot name="linkLabel">{{ linkLabel }}</slot>
      </Link>
    </div>
  </div>
</template>
