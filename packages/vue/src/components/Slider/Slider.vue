<script setup lang="ts">
import { computed, nextTick, useId } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Slider/Slider.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

export interface SliderProps {
  /** Controlled value. Use with v-model. */
  modelValue?: number;
  /** Uncontrolled initial value (defaults to `min`). */
  defaultValue?: number;
  /** Figma min (default 0). */
  min?: number;
  /** Figma max (default 100). */
  max?: number;
  /** Native step (default 1). */
  step?: number;
  /** Visible label rendered above the track (Figma "Label"). */
  label?: string;
  /** Figma "(Optional)" suffix shown next to the label. */
  optional?: boolean;
  /** Render the live value at the right of the header (Figma "500"). Defaults to `true`. */
  showValue?: boolean;
  /** Custom formatter for the visible value (default: thousands separators, e.g. `1,000`). */
  formatValue?: (value: number) => string;
  /**
   * Figma "Tooltip" boolean — value bubble above the thumb, shown while the
   * thumb is hovered, focused or dragged. Defaults to `false`.
   */
  tooltip?: boolean;
  disabled?: boolean;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  id?: string;
  name?: string;
}

const props = withDefaults(defineProps<SliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  optional: false,
  showValue: true,
  tooltip: false,
  disabled: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  'update:modelValue': [value: number];
  valueChange: [value: number];
}>();

defineSlots<{
  /** Overrides `label`; it names the slider through the `<label>` element. */
  label?(): unknown;
}>();

const [currentValue, setValue, isControlled] = useControllableState<number>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? props.min,
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'Slider value',
});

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
</script>

<template>
  <div
    :class="clsx(styles.root, disabled && styles.disabled, tooltip && styles.withTooltip)"
    :data-progress="hasProgress ? 'positive' : 'zero'"
    :aria-disabled="disabled || undefined"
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
    <!-- Same track structure as RangeSlider: rail + fill divs under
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
        :name="name"
        :aria-label="label == null && !$slots.label ? ariaLabel : undefined"
        :aria-labelledby="ariaLabelledby"
        :aria-describedby="ariaDescribedby"
        :aria-valuetext="formatValue ? formattedValue : undefined"
        @input="handleInput"
      />
      <div
        v-if="tooltip"
        :class="styles.tooltip"
        aria-hidden="true"
      >
        {{ formattedValue }}
      </div>
    </div>
  </div>
</template>
