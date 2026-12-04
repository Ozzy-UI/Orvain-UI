<script setup lang="ts">
import { computed } from 'vue';
import Slider from '../Slider/Slider.vue';
import type { SliderValue } from '../Slider/types';

export type RangeSliderValue = [lower: number, upper: number];

/** @deprecated Use `<Slider>` with a `[lower, upper]` v-model: `<Slider :default-value="[20, 80]" />`. */
export interface RangeSliderProps {
  /** Controlled `[lower, upper]` pair. Use with v-model. */
  modelValue?: RangeSliderValue;
  /** Uncontrolled initial range (defaults to `[min, min]`). */
  defaultValue?: RangeSliderValue;
  /** Lower bound of the input domain (default 0). */
  min?: number;
  /** Upper bound of the input domain (default 100). */
  max?: number;
  /** Native step (default 1). */
  step?: number;
  /** Minimum allowed distance between thumbs (default `step`). */
  minDistance?: number;
  /** Visible label rendered above the track (Figma "Label"). */
  label?: string;
  /** Figma "(Optional)" suffix shown next to the label. */
  optional?: boolean;
  /** Render the live range at the right of the header. Defaults to `true`. */
  showValue?: boolean;
  /** Custom formatter for the visible value (default: `${lower} – ${upper}` with thousands separators). */
  formatValue?: (range: RangeSliderValue) => string;
  /**
   * Per-thumb formatter — each thumb announces its own value
   * (`aria-valuetext`) and shows it in its tooltip (default: thousands separators).
   */
  formatThumbValue?: (value: number) => string;
  /**
   * Figma "Tooltip" boolean — value bubble above each thumb, shown while that
   * thumb is hovered, focused or dragged. Defaults to `false`.
   */
  tooltip?: boolean;
  /** Disable both thumbs. */
  disabled?: boolean;
  /** Override the lower thumb's accessible name. */
  lowerAriaLabel?: string;
  /** Override the upper thumb's accessible name. */
  upperAriaLabel?: string;
  /** Optional dom id; lower thumb gets `${id}-lower`. */
  id?: string;
  /** Form name applied to both thumbs. */
  name?: string;
}

const props = withDefaults(defineProps<RangeSliderProps>(), {
  min: 0,
  max: 100,
  step: 1,
  optional: false,
  showValue: true,
  tooltip: false,
  disabled: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: RangeSliderValue];
  valueChange: [value: RangeSliderValue];
}>();

defineSlots<{
  /** Overrides the visible `label`; the thumbs' names still come from the prop or `aria-label`. */
  label?(): unknown;
}>();

/**
 * @deprecated Use `<Slider>` with a `[lower, upper]` v-model (same props, same pixels). Kept as a thin wrapper.
 */
const bound = computed(() => ({
  ...props,
  defaultValue: props.defaultValue ?? ([props.min, props.min] as RangeSliderValue),
  formatValue: props.formatValue ? (v: SliderValue) => props.formatValue!(v as RangeSliderValue) : undefined,
}));

function onUpdate(v: SliderValue) {
  emit('update:modelValue', v as RangeSliderValue);
}
function onChange(v: SliderValue) {
  emit('valueChange', v as RangeSliderValue);
}
</script>

<template>
  <Slider v-bind="bound" @update:model-value="onUpdate" @value-change="onChange">
    <template v-if="$slots.label" #label><slot name="label" /></template>
  </Slider>
</template>
