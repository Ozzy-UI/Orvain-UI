<script setup lang="ts">
import { computed, nextTick, useId } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Slider/Slider.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import type { SliderEmits, SliderProps } from './types';
import SliderFields from './SliderFields.vue';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

export type SliderRailProps = SliderProps;

const props = withDefaults(defineProps<SliderRailProps>(), {
  min: 0,
  max: 100,
  step: 1,
  optional: false,
  showValue: true,
  tooltip: false,
  disabled: false,
  readOnly: false,
  editable: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<SliderEmits>();

defineSlots<{
  /** Overrides `label`; it names the slider through the `<label>` element. */
  label?(): unknown;
}>();

const [currentValue, store, isControlled] = useControllableState<number>({
  value: () => props.modelValue as number | undefined,
  defaultValue: (props.defaultValue as number | undefined) ?? props.min,
  name: 'Slider value',
});
function setValue(next: number) {
  const prev = currentValue.value;
  if (next === prev) return;
  store(next);
  emit('update:modelValue', next);
  emit('valueChange', next, { thumb: 'single', dir: next > prev ? 1 : -1 });
}
function onCommitField(_: number, n: number) {
  setValue(n);
  emit('valueCommit', n);
}

// Read-only: focusable and announced, but the value never changes (disabled wins).
const locked = computed(() => props.readOnly && !props.disabled);

const generated = useId();
const inputId = computed(() => props.id ?? `orvain-slider-${generated}`);

const progress = computed(() => {
  const range = props.max - props.min;
  if (range <= 0) return 0;
  const raw = ((currentValue.value - props.min) / range) * 100;
  return Math.max(0, Math.min(100, raw));
});
const hasProgress = computed(() => currentValue.value > props.min);

const renderValue = computed(() => props.showValue);
const formattedValue = computed(() =>
  props.formatValue
    ? props.formatValue(currentValue.value)
    : numberFormat.format(currentValue.value),
);

const rootStyle = computed(() => ({
  '--sld-progress': `${progress.value}%`,
}));

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement;
  if (locked.value) {
    // Put the native thumb back: the value is read-only.
    target.value = String(currentValue.value);
    return;
  }
  setValue(Number(target.value));
  // A controlled slider only moves when the parent applies the value; if it
  // doesn't, put the native thumb back where the prop says it is.
  if (isControlled.value) {
    void nextTick(() => {
      const shown = String(currentValue.value);
      if (target.value !== shown) target.value = shown;
    });
  }
}
/** Keys that move a native range input. */
const VALUE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);
function onLockedKey(event: KeyboardEvent) {
  if (locked.value && VALUE_KEYS.has(event.key)) event.preventDefault();
}
</script>

<template>
  <div
    :class="clsx(styles.root, disabled && styles.disabled, locked && styles.readOnly, tooltip && styles.withTooltip)"
    :data-progress="hasProgress ? 'positive' : 'zero'"
    :aria-disabled="disabled || undefined"
    :data-readonly="locked || undefined"
    :style="rootStyle"
    v-bind="restAttrs()"
  >
    <div
      v-if="label != null || $slots.label || renderValue"
      :class="styles.header"
    >
      <!-- The sr-only space makes the accessible name "Label (Optional)". -->
      <label
        v-if="label != null || $slots.label"
        :class="styles.label"
        :for="inputId"
      >
        <slot name="label">{{ label }}</slot><template v-if="optional"><span :class="styles.srOnly">{{ ' ' }}</span><span :class="styles.optional">(Optional)</span></template>
      </label>
      <span
        v-if="renderValue"
        :class="styles.value"
        aria-hidden="true"
      >
        {{ formattedValue }}
      </span>
    </div>
    <!-- Same track structure as the range rail: rail + fill divs under
         the native input, so the fill ends exactly under the thumb. -->
    <div :class="styles.track">
      <div :class="styles.trackBg" />
      <div :class="styles.trackFill" />
      <input
        :id="inputId"
        type="range"
        :class="styles.input"
        :min="min"
        :max="max"
        :step="step"
        :value="currentValue"
        :disabled="disabled || undefined"
        :aria-readonly="locked || undefined"
        :name="name"
        :aria-label="label == null && !$slots.label ? ariaLabel : undefined"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="ariaDescribedby"
        :aria-valuetext="formatValue ? formattedValue : undefined"
        @input="handleInput"
        @keydown="onLockedKey"
        @change="!locked && emit('valueCommit', Number(($event.target as HTMLInputElement).value))"
      />
      <div
        v-if="tooltip"
        :class="styles.tooltip"
        aria-hidden="true"
      >
        {{ formattedValue }}
      </div>
    </div>
    <SliderFields
      v-if="editable"
      :values="[currentValue]"
      :labels="[label ?? ariaLabel ?? '']"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :read-only="locked"
      @commit="onCommitField"
    />
  </div>
</template>
