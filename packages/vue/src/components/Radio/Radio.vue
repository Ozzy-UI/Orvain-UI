<script lang="ts">
/** Shared by every Radio instance: puts a controlled radio's native `checked`
 *  back to the state its owner holds. */
const restoreChecked = new WeakMap<HTMLInputElement, () => void>();
</script>

<script setup lang="ts">
import { computed, inject, nextTick, ref, watchEffect } from 'vue';
import { clsx } from 'clsx';
import { RADIO_GROUP_KEY } from '../RadioGroup/context';
import styles from '@orvain/styles/components/Radio/Radio.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export interface RadioProps {
  /** Controlled checked state (use with `update:checked` via v-model:checked). */
  checked?: boolean;
  /** Uncontrolled initial checked state — ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — elevated inner shape: a 13×13 disc when Resting,
   *  or a 10×10 floating dot when Active (both carry the drop shadow). */
  shadow?: boolean;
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

// Inside a <RadioGroup>, a radio with a `value` reads its name, checked state
// and disabled flag from the group, and reports its selection back to it.
const group = inject(RADIO_GROUP_KEY, null);
const inGroup = computed(() => group != null && props.value !== undefined);
const isChecked = computed(() =>
  group != null && props.value !== undefined
    ? group.value.value === String(props.value)
    : (props.checked ?? props.defaultChecked),
);
const isDisabled = computed(() => props.disabled || (group?.disabled.value ?? false));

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

function onChange(event: Event) {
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
  const scope = target.form ?? target.ownerDocument;
  const selector = `input[type="radio"][name=${JSON.stringify(target.name)}]`;
  void nextTick(() => {
    const radios = target.name ? [...scope.querySelectorAll<HTMLInputElement>(selector)] : [];
    if (!radios.includes(target)) radios.push(target);
    for (const radio of radios) restoreChecked.get(radio)?.();
  });
}

// In a RadioGroup every radio shares the group's name.
const inputName = computed(() => (inGroup.value && group != null ? group.name.value : props.name));
</script>

<template>
  <span
    :class="clsx(styles.root, $attrs.class as string)"
    :data-brand="brand || undefined"
    :data-shadow="shadow || undefined"
    v-bind="restAttrs()"
  >
    <input
      :id="id"
      ref="inputRef"
      type="radio"
      :class="styles.input"
      :checked="isChecked"
      :disabled="isDisabled || undefined"
      :name="inputName"
      :value="value"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="ariaDescribedby"
      @change="onChange"
    />
    <span :class="styles.box" aria-hidden="true" />
    <span :class="styles.inner" aria-hidden="true" />
    <span :class="styles.dot" aria-hidden="true" />
  </span>
</template>
