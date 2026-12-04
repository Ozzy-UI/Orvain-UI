<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import ColorSlider from '../../../ColorSlider/ColorSlider.vue';

/** One track of the colour blocks: Color Slider in its panel look, in real units, with the "change is done" call. */
const props = withDefaults(
  defineProps<{
    label: string;
    /** `hue` draws the rainbow, `opacity` fades `color` in over a checkerboard. */
    type?: 'hue' | 'opacity';
    min?: number;
    max?: number;
    step?: number;
    big?: number;
    value: number;
    valueText?: ((v: number) => string) | undefined;
    /** Opacity only: the solid colour at the full end (data). */
    color?: string;
  }>(),
  { type: 'hue', min: 0, max: 100, step: 1, big: 10, valueText: undefined, color: undefined },
);
const emit = defineEmits<{
  change: [v: number];
  /** Pointer released, or 700 ms after the last key. */
  end: [];
  enter: [];
}>();
const slider = ref<InstanceType<typeof ColorSlider> | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    emit('enter');
    return;
  }
  // A key the track took (it stops the default) is a change: report the end after a pause.
  if (!e.defaultPrevented) return;
  clearTimeout(timer);
  timer = setTimeout(() => emit('end'), 700);
};
defineExpose({ focus: () => (slider.value?.$el as HTMLElement | undefined)?.querySelector<HTMLElement>('[role="slider"]')?.focus() });
</script>

<template>
  <ColorSlider
    ref="slider"
    look="panel"
    :type="props.type"
    :min="props.min"
    :max="props.max"
    :step="props.step"
    :big-step="props.big"
    :color="props.color"
    :aria-label="props.label"
    :aria-valuetext="props.valueText ? props.valueText(props.value) : String(Math.round(props.value))"
    :model-value="props.value"
    @value-change="(v: number | number[]) => emit('change', v as number)"
    @drag-end="emit('end')"
    @keydown="onKeydown"
  />
</template>
