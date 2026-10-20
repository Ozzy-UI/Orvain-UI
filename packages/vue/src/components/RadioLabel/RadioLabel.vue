<script setup lang="ts">
import { computed, inject, useId } from 'vue';
import { clsx } from 'clsx';
import Radio from '../Radio/Radio.vue';
import type { RadioProps } from '../Radio/Radio.vue';
import { RADIO_GROUP_KEY } from '../RadioGroup/context';
import styles from '@orvain/styles/components/RadioLabel/RadioLabel.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export interface RadioLabelProps {
  /** Primary label text — Figma "editLabel". */
  label?: string;
  /** Parenthetical sublabel — Figma "editSubLabel". */
  subLabel?: string;
  /** Inline pill text rendered next to the sublabel (Figma "New"). */
  badge?: string;
  /** Description paragraph beneath the title — Figma "editDescription". */
  description?: string;
  /** Link label rendered under the description (Figma "Link Label"). */
  linkLabel?: string;
  /** When set, the link renders as an <a> with this href. */
  linkHref?: string;
  /** Figma "Right Checkbox?=Yes" — flips Radio to the right side. */
  rightRadio?: boolean;
  /** Controlled checked state (v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Figma "Brand?=Yes" — recolour Active states with brand blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — show the elevated inner tile on Resting. */
  shadow?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string | number;
  id?: string;
  ariaLabelledby?: string;
  /** Overrides forwarded to the inner `<Radio>`.
   *  @example <RadioLabel :radio-props="{ shadow: true, disabled: true }" /> */
  radioProps?: Partial<RadioProps>;
}

const props = withDefaults(defineProps<RadioLabelProps>(), {
  rightRadio: false,
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so an
  // uncontrolled row isn't pinned unchecked.
  checked: undefined,
  defaultChecked: false,
  brand: false,
  shadow: false,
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
  /** Overrides `linkLabel`. */
  linkLabel?(): unknown;
  /** Trailing slot aligned to the row's start edge — Figma "Card Providers"
   *  chip in the payment-method rows (node 8540:29399). */
  trailing?(): unknown;
}>();

// A disabled <RadioGroup> dims every row (text + link), not just the radio.
const group = inject(RADIO_GROUP_KEY, null);
const isDisabled = computed(() => props.disabled || (group?.disabled.value ?? false));

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-rbl`);
const hasDescription = computed(() => props.description != null || !!slots.description);
const descriptionId = computed(() =>
  hasDescription.value ? `${inputId.value}-description` : undefined,
);

// `exactOptionalPropertyTypes` forbids passing `undefined` to optional props,
// so build the bound prop bag conditionally and let v-bind drop absent keys.
const radioBindings = computed(() => {
  const bag: Record<string, unknown> = {
    id: inputId.value,
    defaultChecked: props.defaultChecked,
    brand: props.brand,
    shadow: props.shadow,
    disabled: props.disabled,
  };
  if (props.checked !== undefined) bag.checked = props.checked;
  if (props.name !== undefined) bag.name = props.name;
  if (props.value !== undefined) bag.value = props.value;
  if (ariaLabel.value !== undefined) bag['aria-label'] = ariaLabel.value;
  if (props.ariaLabelledby !== undefined) bag.ariaLabelledby = props.ariaLabelledby;
  if (descriptionId.value !== undefined) bag.ariaDescribedby = descriptionId.value;
  return bag;
});

function onRadioUpdate(value: boolean) {
  emit('update:checked', value);
  emit('checkedChange', value);
}

function onRadioChange(event: Event) {
  emit('change', event);
}

function onLinkClick(event: MouseEvent) {
  if (isDisabled.value) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('linkClick', event);
}
</script>

<template>
  <div
    :class="clsx(styles.root, isDisabled && styles.disabled, ($attrs.class as string) || undefined)"
    :data-right-radio="rightRadio || undefined"
    :aria-disabled="isDisabled || undefined"
    v-bind="restAttrs()"
  >
    <span :class="styles.radioSlot">
      <Radio
        v-bind="{ ...(radioBindings), ...(radioProps ?? {}) }"
        @update:checked="onRadioUpdate"
        @change="onRadioChange"
      />
    </span>
    <div :class="styles.content">
      <!-- htmlFor ties the title row click → selects the radio via native
           label semantics. Description sits outside so clicks on body
           text don't double-toggle. -->
      <div :class="styles.text">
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
      </div>
      <template v-if="linkLabel != null || $slots.linkLabel">
        <!-- A disabled link is not a link (APG): render the same box as plain text. -->
        <span v-if="linkHref != null && isDisabled" :class="clsx(styles.link, styles.disabledLink)">
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </span>
        <a v-else-if="linkHref != null" :class="styles.link" :href="linkHref" @click="onLinkClick">
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </a>
        <button
          v-else
          type="button"
          :class="clsx(styles.link, isDisabled && styles.disabledLink)"
          :disabled="isDisabled || undefined"
          @click="onLinkClick"
        >
          <slot name="linkLabel">{{ linkLabel }}</slot>
        </button>
      </template>
    </div>
    <div v-if="$slots.trailing" :class="styles.trailing">
      <slot name="trailing" />
    </div>
  </div>
</template>
