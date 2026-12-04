<script setup lang="ts" generic="V extends SliderValue = number">
import { computed } from 'vue';
import type { SliderChangeDetails, SliderEmits, SliderProps, SliderRangeThumb, SliderValue } from './types';
import SliderRail from './SliderRail.vue';
import SliderRailRange from './SliderRailRange.vue';
import SliderSteps from './SliderSteps.vue';
import SliderTrack from './SliderTrack.vue';


/**
 * One slider for every look: a number `v-model` is one thumb, a `[lower, upper]` pair is a range; `steps` makes
 * discrete stops. The rail look (default) is the Figma Slider / Range Slider / stepped slider on native range
 * inputs; the track looks (`track`, `slim`, `thin`, `segments`, `fader`) run on the WAI-ARIA `role="slider"` engine the
 * slider blocks share. `aria-label` and other attrs reach the labelled element.
 */
const props = withDefaults(defineProps<SliderProps<V>>(), {
  look: 'rail',
  optional: false,
  showValue: true,
  tooltip: false,
  disabled: false,
  readOnly: false,
  snap: false,
  band: false,
  draw: false,
  empty: false,
  editable: false,
});
const emit = defineEmits<SliderEmits<V>>();
// The parts take any value; `V` only types what the caller sees.
const bound = props as unknown as SliderProps;
defineSlots<{
  /** Overrides `label`. */
  label?(): unknown;
  /** Track looks: what sits on the knob (e.g. a riding number). */
  thumbContent?(): unknown;
  /** Track looks: drawn under the knobs, sharing their x mapping (`--v`, or `--lo` / `--hi`, as 0..1 fractions). */
  backdrop?(): unknown;
  /** Thin look: what sits under the rail's two ends, spread to the edges (e.g. two spans: the first and last value). */
  endLabels?(): unknown;
}>();

const relay = {
  update: (v: SliderValue) => emit('update:modelValue', v as V),
  change: (v: SliderValue, d: SliderChangeDetails) => emit('valueChange', v as V, d),
  commit: (v: SliderValue) => emit('valueCommit', v as V),
  active: (t: SliderRangeThumb | null) => emit('activeThumbChange', t),
  dragging: (d: boolean) => emit('draggingChange', d),
};

const part = computed(() => {
  if (props.look !== 'rail') return SliderTrack;
  if (props.steps != null) return SliderSteps;
  if (Array.isArray(props.modelValue ?? props.defaultValue)) return SliderRailRange;
  return SliderRail;
});
</script>

<template>
  <component
    :is="part"
    v-bind="bound"
    @update:model-value="relay.update"
    @value-change="relay.change"
    @value-commit="relay.commit"
    @active-thumb-change="relay.active"
    @dragging-change="relay.dragging"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template v-if="$slots.thumbContent" #thumbContent><slot name="thumbContent" /></template>
    <template v-if="$slots.backdrop" #backdrop><slot name="backdrop" /></template>
    <template v-if="$slots.endLabels" #endLabels><slot name="endLabels" /></template>
  </component>
</template>
