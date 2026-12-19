<script setup lang="ts">
import { computed, ref, useAttrs, type CSSProperties } from 'vue';
import { clsx } from 'clsx';
import { clamp } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ColorSlider/ColorSlider.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Slider kind: a `hue` (rainbow) or an `opacity` track. */
export type ColorSliderType = 'hue' | 'opacity';

/** Position along the track, 0 (left) → 1 (right), or `min`..`max` in real units. */
export type ColorSliderValue = number;

export interface ColorSliderProps {
  /** `hue` (rainbow) or `opacity` (transparent to `color`). @default 'hue' */
  type?: ColorSliderType;
  /** Controlled position. Use with v-model. */
  modelValue?: ColorSliderValue;
  /** Uncontrolled initial position (hue 0.8, opacity 1). */
  defaultValue?: ColorSliderValue;
  /** Track end colour for `opacity` (default Blue/700). Ignored for `hue`. */
  color?: string;
  /** Disable interaction. */
  disabled?: boolean;
  /** Real units. When `max` is set, the value runs from `min` to `max` (hue 0
   *  to 360, opacity 0 to 100) instead of 0 to 1, the keys move by `step`
   *  (Shift and the Page keys by `bigStep`) and the handle announces the real
   *  number. */
  max?: number;
  /** Real units: the low end. @default 0 */
  min?: number;
  /** Real units: one arrow-key press, and the grid a drag snaps to. @default 1 */
  step?: number;
  /** Real units: Shift + arrow and the Page keys. @default 10 */
  bigStep?: number;
}

const props = withDefaults(defineProps<ColorSliderProps>(), {
  type: 'hue',
  disabled: false,
  max: undefined,
  min: 0,
  step: 1,
  bigStep: 10,
});
const { ariaLabel } = useAriaLabel();
// The native `aria-label` / `aria-valuetext` name and voice every handle
// (React reads both from HTMLAttributes); every other attr stays on the root.
const attrs = useAttrs();
const HANDLE_ATTRS = new Set(['aria-label', 'aria-valuetext']);
const restAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([k]) => !HANDLE_ATTRS.has(k)));
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:modelValue', value: ColorSliderValue): void;
  (e: 'valueChange', value: ColorSliderValue): void;
  /** A pointer drag ended (released or cancelled). */
  (e: 'dragEnd'): void;
}>();

/** Default positions: hue thumb ≈ 80%, opacity thumb at the right end. */
const DEFAULTS: Record<ColorSliderType, ColorSliderValue> = {
  hue: 0.8,
  opacity: 1,
};

/** Arrow-key increment (1% of the track per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the track). */
const BIG_STEP = 0.1;

/** Default spoken value — hue in degrees, opacity as a percentage. */
function valueText(stop: number): string {
  const spoken = attrs['aria-valuetext'] as string | undefined;
  if (spoken !== undefined) return spoken;
  return props.type === 'hue' ? `${Math.round(stop * 360)}°` : `${Math.round(stop * 100)}%`;
}

const thumbPx = 20; /* colorSliders.geometry.thumbSingle */

// Controlled by value presence: a parent driving the slider from store state
// without `v-model` still expects the prop to be authoritative.
const [current, setCurrent] = useControllableState<ColorSliderValue>({
  value: () => props.modelValue,
  defaultValue: () => props.defaultValue ?? DEFAULTS[props.type],
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'ColorSlider value',
});
/* Real units (`max` set): the value runs min..max; the track still works in fractions. */
const units = computed(() => props.max !== undefined);
const span = computed(() => (units.value ? (props.max as number) - props.min : 1));
const toFraction = (v: number): number =>
  units.value ? clamp(span.value === 0 ? 0 : (v - props.min) / span.value, 0, 1) : v;
const fromFraction = (f: number): number =>
  units.value
    ? clamp(Math.round((props.min + f * span.value) / props.step) * props.step, props.min, props.max as number)
    : f;
const stop = computed<number>(() => toFraction(current.value));
const dragging = ref(false);

const rootEl = ref<HTMLDivElement | null>(null);
const thumbEl = ref<HTMLDivElement | null>(null);

const rootStyle = computed<CSSProperties>(() => ({
  ...(props.color ? { '--cmp-color': props.color } : null),
}));

const baseLabel = computed(() => ariaLabel.value ?? `${props.type} slider`);

function commit(fraction: number): void {
  setCurrent(fromFraction(clamp(fraction, 0, 1)));
}

function fractionFromClientX(clientX: number, el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const usable = rect.width - thumbPx;
  if (usable <= 0) return 0;
  return clamp((clientX - rect.left - thumbPx / 2) / usable, 0, 1);
}

function onPointerDown(event: PointerEvent): void {
  if (props.disabled || event.button !== 0 || !rootEl.value) return;
  const fraction = fractionFromClientX(event.clientX, rootEl.value);
  try {
    rootEl.value.setPointerCapture(event.pointerId);
  } catch {
    /* the pointer is already gone */
  }
  dragging.value = true;
  thumbEl.value?.focus({ preventScroll: true });
  commit(fraction);
}

function onPointerEnd(): void {
  if (!dragging.value) return;
  dragging.value = false;
  emit('dragEnd');
}

function onPointerMove(event: PointerEvent): void {
  if (props.disabled || !rootEl.value?.hasPointerCapture(event.pointerId)) return;
  commit(fractionFromClientX(event.clientX, rootEl.value));
}

function onThumbKeyDown(event: KeyboardEvent): void {
  if (props.disabled) return;
  let next = stop.value;
  const big = units.value ? props.bigStep / (span.value || 1) : BIG_STEP;
  const step = event.shiftKey ? big : units.value ? props.step / (span.value || 1) : STEP;
  switch (event.key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      next -= step;
      break;
    case 'ArrowRight':
    case 'ArrowUp':
      next += step;
      break;
    case 'PageDown':
      next -= big;
      break;
    case 'PageUp':
      next += big;
      break;
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  commit(next);
}
</script>

<template>
  <div
    ref="rootEl"
    :class="clsx(styles.root, type === 'opacity' && styles.typeOpacity, disabled && styles.disabled)"
    :style="rootStyle"
    v-bind="restAttrs()"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
    @mousedown.prevent
  >
    <div :class="styles.track" aria-hidden="true" />
    <div
      ref="thumbEl"
      :class="styles.thumb"
      :style="{ '--cmp-pos': String(stop) } as CSSProperties"
      role="slider"
      :aria-label="baseLabel"
      :aria-valuemin="units ? min : 0"
      :aria-valuemax="units ? max : 100"
      :aria-valuenow="units ? Math.round(fromFraction(stop)) : Math.round(stop * 100)"
      :aria-valuetext="valueText(stop)"
      :aria-disabled="disabled || undefined"
      :tabindex="disabled ? -1 : 0"
      @keydown="onThumbKeyDown($event)"
    />
  </div>
</template>
