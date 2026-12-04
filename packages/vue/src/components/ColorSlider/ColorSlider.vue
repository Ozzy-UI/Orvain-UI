<script setup lang="ts">
import { computed, ref, useAttrs, watch, type CSSProperties } from 'vue';
import { clsx } from 'clsx';
import { clamp } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ColorSlider/ColorSlider.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Slider kind. Mirrors the Figma "Type" axis (the two Gradient variants fold
 *  into `gradient` + `activeStop`). */
export type ColorSliderType = 'hue' | 'opacity' | 'gradient';

/** Position(s) along the track, each 0 (left) → 1 (right). `hue`/`opacity` use
 *  a single number; `gradient` uses one position per stop (default `[left, right]`). */
export type ColorSliderValue = number | number[];

export interface ColorSliderProps {
  /** Figma "Type" — `hue` (rainbow) · `opacity` · `gradient` (two stops). Default `hue`. */
  type?: ColorSliderType;
  /** Controlled position(s). Use with v-model. `number` for hue/opacity, `[left, right]` for gradient. */
  modelValue?: ColorSliderValue;
  /** Uncontrolled initial position(s) (defaults to the Figma position per type). */
  defaultValue?: ColorSliderValue;
  /** Track end colour for `opacity`/`gradient` (default Blue/700). Ignored for `hue`. */
  color?: string;
  /** Gradient only — CSS colour of each stop (parallel to `value`). Paints the
   *  track and each stop's handle. Omit for the default transparent → `color` look. */
  colors?: string[];
  /** Gradient only — index of the stop that wears the active ring. Default `0`. */
  activeStop?: number;
  /** Disable interaction (role-implied — no Figma variant). */
  disabled?: boolean;
  /** `panel`: the track of the colour blocks. It fills the width of its
   *  container, with a 12px track, a hairline edge and a handle that grows
   *  while it is dragged. @default 'default' */
  look?: ColorSliderLook;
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

/** Look of the track. */
export type ColorSliderLook = 'default' | 'panel';

const props = withDefaults(defineProps<ColorSliderProps>(), {
  type: 'hue',
  activeStop: 0,
  disabled: false,
  look: 'default',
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
  /** Gradient only — a stop became the active one (press or focus). */
  (e: 'activeStopChange', index: number): void;
  /** Gradient only — `v-model:activeStop`. */
  (e: 'update:activeStop', index: number): void;
  /** Gradient only — Delete / Backspace pressed on a stop. */
  (e: 'removeStop', index: number): void;
  /** A pointer drag ended (released or cancelled). */
  (e: 'dragEnd'): void;
}>();

/** Figma default positions: hue thumb ≈ 77.2%, opacity thumb at the right end,
 *  gradient stops flush left+right. */
const DEFAULTS: Record<ColorSliderType, ColorSliderValue> = {
  hue: 0.8,
  opacity: 1,
  gradient: [0, 1],
};

/** Arrow-key increment (1% of the track per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the track). */
const BIG_STEP = 0.1;

/** Default spoken value — hue in degrees, opacity/gradient as a percentage. */
function valueText(stop: number): string {
  const spoken = attrs['aria-valuetext'] as string | undefined;
  if (spoken !== undefined) return spoken;
  return props.type === 'hue' ? `${Math.round(stop * 360)}°` : `${Math.round(stop * 100)}%`;
}

/** Drops the alpha channel of an `rgba(...)` colour (stop handles are opaque). */
const opaque = (css: string): string =>
  css.replace(/^rgba(([^,]+),([^,]+),([^,]+),[^)]+)$/i, 'rgb($1,$2,$3)');

/** Accessible name of a gradient stop: first = start, last = end. */
const stopName = (index: number, count: number): string =>
  index === 0 ? 'start' : index === count - 1 ? 'end' : `stop ${index + 1}`;

const isGradient = computed(() => props.type === 'gradient');
const thumbPx = computed(() => (isGradient.value ? 32 : 20)); /* colorSliders.geometry.thumb* */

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
const rawStops = computed<number[]>(() =>
  Array.isArray(current.value) ? current.value : [current.value],
);
const stops = computed<number[]>(() => rawStops.value.map(toFraction));
const dragging = ref(false);

const active = ref<number>(props.activeStop);
watch(
  () => props.activeStop,
  (next) => {
    active.value = next;
  },
);
const rootEl = ref<HTMLDivElement | null>(null);
const thumbEls = ref<(HTMLDivElement | null)[]>([]);
const dragIndex = ref<number>(0);

function setThumbRef(el: Element | null, index: number): void {
  thumbEls.value[index] = el as HTMLDivElement | null;
}

/* Gradient with per-stop colours: paint the track in position order (stops may
   cross) from the stops' own colours. */
const stopColors = computed<string[] | null>(() =>
  isGradient.value && props.colors && props.colors.length === stops.value.length
    ? props.colors
    : null,
);
const trackBg = computed(() =>
  stopColors.value
    ? `linear-gradient(to right, ${stops.value
        .map((p, i) => ({ p, c: (stopColors.value as string[])[i] as string }))
        .sort((a, b) => a.p - b.p)
        .map(({ p, c }) => `${c} ${p * 100}%`)
        .join(', ')})`
    : null,
);

const rootStyle = computed<CSSProperties>(() => ({
  ...(props.color ? { '--cmp-color': props.color } : null),
  ...(trackBg.value ? { '--cmp-track-bg': trackBg.value } : null),
}));

function thumbStyle(stop: number, index: number): CSSProperties {
  return {
    '--cmp-pos': String(stop),
    ...(stopColors.value ? { '--cmp-thumb-fill': opaque(stopColors.value[index] as string) } : null),
  } as CSSProperties;
}

function activate(index: number): void {
  const changed = index !== active.value;
  active.value = index;
  if (isGradient.value && changed) {
    emit('update:activeStop', index);
    emit('activeStopChange', index);
  }
}

const baseLabel = computed(() => ariaLabel.value ?? `${props.type} slider`);

function commit(index: number, fraction: number): void {
  const f = fromFraction(clamp(fraction, 0, 1));
  const next: ColorSliderValue = isGradient.value
    ? rawStops.value.map((p, i) => (i === index ? f : p))
    : f;
  setCurrent(next);
}

function fractionFromClientX(clientX: number, el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const usable = rect.width - thumbPx.value;
  if (usable <= 0) return 0;
  return clamp((clientX - rect.left - thumbPx.value / 2) / usable, 0, 1);
}

function nearestIndex(fraction: number): number {
  if (!isGradient.value) return 0;
  let best = 0;
  stops.value.forEach((p, i) => {
    if (Math.abs(p - fraction) < Math.abs((stops.value[best] ?? 0) - fraction)) best = i;
  });
  return best;
}

function onPointerDown(event: PointerEvent): void {
  if (props.disabled || event.button !== 0 || !rootEl.value) return;
  const fraction = fractionFromClientX(event.clientX, rootEl.value);
  const index = nearestIndex(fraction);
  dragIndex.value = index;
  activate(index);
  try {
    rootEl.value.setPointerCapture(event.pointerId);
  } catch {
    /* the pointer is already gone */
  }
  dragging.value = true;
  thumbEls.value[index]?.focus({ preventScroll: true });
  commit(index, fraction);
}

function onPointerEnd(): void {
  if (!dragging.value) return;
  dragging.value = false;
  emit('dragEnd');
}

function onPointerMove(event: PointerEvent): void {
  if (props.disabled || !rootEl.value?.hasPointerCapture(event.pointerId)) return;
  commit(dragIndex.value, fractionFromClientX(event.clientX, rootEl.value));
}

function onThumbKeyDown(index: number, event: KeyboardEvent): void {
  if (props.disabled) return;
  let next = stops.value[index] ?? 0;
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
    case 'Delete':
    case 'Backspace':
      if (!isGradient.value) return;
      event.preventDefault();
      emit('removeStop', index);
      return;
    default:
      return;
  }
  event.preventDefault();
  activate(index);
  commit(index, next);
}
</script>

<template>
  <div
    ref="rootEl"
    :class="
      clsx(
        styles.root,
        type === 'opacity' && styles.typeOpacity,
        isGradient && styles.typeGradient,
        look === 'panel' && styles.panel,
        dragging && styles.dragging,
        disabled && styles.disabled,
      )
    "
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
      v-for="(stop, index) in stops"
      :key="index"
      :ref="(el) => setThumbRef(el as Element | null, index)"
      :class="clsx(styles.thumb, isGradient && index === active && styles.thumbActive)"
      :style="thumbStyle(stop, index)"
      role="slider"
      :aria-label="isGradient ? `${baseLabel} ${stopName(index, stops.length)}` : baseLabel"
      :aria-valuemin="units ? min : 0"
      :aria-valuemax="units ? max : 100"
      :aria-valuenow="units ? Math.round(fromFraction(stop)) : Math.round(stop * 100)"
      :aria-valuetext="valueText(stop)"
      :aria-disabled="disabled || undefined"
      :tabindex="disabled ? -1 : 0"
      @keydown="onThumbKeyDown(index, $event)"
      @focus="isGradient && index !== active && activate(index)"
    />
  </div>
</template>
