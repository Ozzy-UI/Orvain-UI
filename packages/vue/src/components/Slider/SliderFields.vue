<script setup lang="ts">
import { ref, watch } from 'vue';
import { snapSliderValue } from '@orvain/utils';
import styles from '@orvain/styles/components/Slider/SliderTrack.module.css';

/** One number field per thumb (`editable`): commits on Enter or blur, Escape puts the value back. */
export interface SliderFieldsProps {
  values: readonly number[];
  /** Accessible name of each field (the thumb it is bound to). */
  labels: readonly string[];
  min: number;
  max: number;
  step: number;
  disabled?: boolean | undefined;
  /** Fields show the value but cannot be edited (read-only inputs, still focusable). */
  readOnly?: boolean | undefined;
}

const props = defineProps<SliderFieldsProps>();
/** A typed value, snapped to the step and clamped to min / max; the owner clamps it to its partner. */
const emit = defineEmits<{ commit: [index: number, value: number] }>();

const inputs = ref<HTMLInputElement[]>([]);
const texts = ref<string[]>(props.values.map(String));
let cancelled = false;
watch(
  () => [...props.values],
  (vs) => {
    vs.forEach((v, i) => {
      if (document.activeElement !== inputs.value[i]) texts.value[i] = String(v);
    });
  },
);

function done(i: number) {
  const value = props.values[i] ?? props.min;
  const text = texts.value[i] ?? '';
  if (cancelled) {
    cancelled = false;
    texts.value[i] = String(value);
    return;
  }
  if (props.readOnly) {
    texts.value[i] = String(value);
    return;
  }
  const raw = Number(text.replace(/[^\d.-]/g, ''));
  if (text.trim() === '' || !Number.isFinite(raw)) {
    texts.value[i] = String(value);
    return;
  }
  const n = snapSliderValue(raw, props.min, props.max, props.step);
  if (n !== value) emit('commit', i, n);
  texts.value[i] = String(n);
}

function onKeydown(i: number, e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault();
    done(i);
  } else if (e.key === 'Escape') {
    cancelled = true;
    texts.value[i] = String(props.values[i] ?? props.min);
    inputs.value[i]?.blur();
  }
}
</script>

<template>
  <div :class="styles.fields">
    <label
      v-for="(_, i) in values"
      :key="i"
      :class="styles.fld"
    >
      <input
        :ref="(el) => { if (el) inputs[i] = el as HTMLInputElement; }"
        v-model="texts[i]"
        inputmode="decimal"
        :aria-label="labels[i] ?? ''"
        :disabled="disabled || undefined"
        :readonly="(readOnly && !disabled) || undefined"
        :aria-readonly="(readOnly && !disabled) || undefined"
        @blur="done(i)"
        @keydown="onKeydown(i, $event)"
      >
    </label>
  </div>
</template>
