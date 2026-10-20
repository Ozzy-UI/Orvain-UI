<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Checkbox/Checkbox.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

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
  disabled: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
}>();

const inputEl = ref<HTMLInputElement | null>(null);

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

function onChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:checked', target.checked);
  emit('checkedChange', target.checked);
  emit('change', event);
}
</script>

<template>
  <span
    :class="clsx(styles.root, $attrs.class as string)"
    :data-brand="brand || undefined"
    :data-shadow="shadow || undefined"
    :data-invalid="invalid || undefined"
    v-bind="restAttrs()"
  >
    <input
      :id="id"
      ref="inputEl"
      type="checkbox"
      :class="styles.input"
      :checked="checked ?? defaultChecked"
      :disabled="disabled || undefined"
      :aria-invalid="invalid || undefined"
      :name="name"
      :value="value"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="ariaDescribedby"
      @change="onChange"
    />
    <span :class="styles.box" aria-hidden="true" />
    <span :class="styles.inner" aria-hidden="true" />
    <span :class="styles.iconWrapper" aria-hidden="true">
      <!-- Inner 12×12 check glyph — Figma "Checks/Checkboxes/Good" (7×6px tick).
           Stroke stays 1.6px on purpose: Figma's 0.8px renders as a sub-pixel
           smear at 1x and fails 3:1 non-text contrast. -->
      <svg
        :class="styles.iconCheck"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M2.5 6.6 L5.125 9 L9.5 3"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <!-- Inner 12×12 minus glyph — Figma "Add/Minus Icons" (6px bar). -->
      <svg
        :class="styles.iconMinus"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <line
          x1="3"
          y1="6"
          x2="9"
          y2="6"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </span>
  </span>
</template>
