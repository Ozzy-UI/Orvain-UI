<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import rangeStyles from '@orvain/styles/components/RangeSlider/RangeSlider.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import type { SliderEmits, SliderProps, SliderRange } from './types';
import SliderFields from './SliderFields.vue';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

export type SliderRailRangeProps = SliderProps;

const props = withDefaults(defineProps<SliderRailRangeProps>(), {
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
  /** Overrides the visible `label`; the thumbs' names still come from the prop or `aria-label`. */
  label?(): unknown;
}>();

const [current, store, isControlled] = useControllableState<SliderRange>({
  value: () => props.modelValue as SliderRange | undefined,
  defaultValue: (props.defaultValue as SliderRange | undefined) ?? [props.min, props.min],
  name: 'RangeSlider value',
});
function setCurrent(next: SliderRange) {
  const thumb = next[0] !== safeLower.value ? 'lo' : 'hi';
  const moved = thumb === 'lo' ? next[0] - safeLower.value : next[1] - safeUpper.value;
  store(next);
  emit('update:modelValue', next);
  emit('valueChange', next, { thumb, dir: moved >= 0 ? 1 : -1 });
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function toPercent(n: number, lo: number, hi: number): number {
  const range = hi - lo;
  if (range <= 0) return 0;
  return clamp(((n - lo) / range) * 100, 0, 100);
}

const safeLower = computed(() => clamp(current.value[0], props.min, props.max));
const safeUpper = computed(() => clamp(current.value[1], props.min, props.max));
const gap = computed(() => props.minDistance ?? props.step);

// Read-only: focusable and announced, but the value never changes (disabled wins).
const locked = computed(() => props.readOnly && !props.disabled);

const generated = useId();
const baseId = computed(() => props.id ?? `orvain-range-slider-${generated}`);
const lowerId = computed(() => `${baseId.value}-lower`);
const upperId = computed(() => `${baseId.value}-upper`);

const lowerPct = computed(() =>
  toPercent(safeLower.value, props.min, props.max),
);
const upperPct = computed(() =>
  toPercent(safeUpper.value, props.min, props.max),
);
// Equal non-zero values are still a range; only [min, min] is empty.
const hasFill = computed(
  () => safeUpper.value > safeLower.value || safeLower.value > props.min,
);

// Both inputs span the whole track, so where the thumbs overlap the
// later (upper) input would always win. Raise whichever thumb is
// nearest to the hovering pointer; ties go to the side of the pointer.
const trackRef = ref<HTMLDivElement | null>(null);
const lowerOnTop = ref(false);
const lowerEl = ref<HTMLInputElement | null>(null);
const upperEl = ref<HTMLInputElement | null>(null);

/* A thumb drag is in progress. */
let dragging = false;
/* While both thumbs coincide the drag direction picks the thumb: the native
   input that grabbed the press can't pass its neighbour, so its moves are
   routed to the other value (set once the direction is known). */
let swap: 'lower' | 'upper' | null = null;

function releaseDrag(): void {
  if (swap) (swap === 'lower' ? lowerEl : upperEl).value?.focus();
  dragging = false;
  swap = null;
}

onMounted(() => {
  window.addEventListener('pointerup', releaseDrag);
  window.addEventListener('pointercancel', releaseDrag);
});
onBeforeUnmount(() => {
  window.removeEventListener('pointerup', releaseDrag);
  window.removeEventListener('pointercancel', releaseDrag);
});

// Press on the bare track (the inputs only take the pointer on their thumbs):
// the nearest thumb jumps there and takes focus, like the single Slider. A
// press on a thumb starts a drag instead.
function onTrackPointerDown(event: PointerEvent) {
  if (props.disabled || locked.value) return;
  if (event.target !== event.currentTarget) {
    dragging = true;
    swap = null;
    return;
  }
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const frac = rect.width > 0 ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0;
  const stepped = Math.round((frac * (props.max - props.min)) / props.step) * props.step + props.min;
  const v = clamp(stepped, props.min, props.max);
  const dl = Math.abs(v - safeLower.value);
  const du = Math.abs(v - safeUpper.value);
  if (dl < du || (dl === du && v < safeLower.value)) {
    commit([clamp(Math.min(v, safeUpper.value - gap.value), props.min, props.max), safeUpper.value]);
    lowerEl.value?.focus();
  } else {
    commit([safeLower.value, clamp(Math.max(v, safeLower.value + gap.value), props.min, props.max)]);
    upperEl.value?.focus();
  }
}

function onTrackPointerMove(event: PointerEvent) {
  if (event.buttons || !trackRef.value) return;
  const rect = trackRef.value.getBoundingClientRect();
  const range = props.max - props.min;
  const x = (v: number) =>
    rect.left + (range > 0 ? (v - props.min) / range : 0) * rect.width;
  const dl = Math.abs(event.clientX - x(safeLower.value));
  const du = Math.abs(event.clientX - x(safeUpper.value));
  lowerOnTop.value =
    dl < du || (dl === du && event.clientX < x(safeLower.value));
}

// Thumbs stacked on one end: the pointer logic can't free them (the upper
// input always wins), so raise the one that can still move.
const lowerRaised = computed(() => {
  const stacked = safeLower.value === safeUpper.value;
  if (stacked && safeUpper.value >= props.max) return true;
  if (stacked && safeLower.value <= props.min) return false;
  return lowerOnTop.value;
});

function formatThumb(v: number): string {
  return props.formatThumbValue ? props.formatThumbValue(v) : numberFormat.format(v);
}

const formattedValue = computed(() =>
  props.formatValue
    ? props.formatValue([safeLower.value, safeUpper.value])
    : `${numberFormat.format(safeLower.value)} – ${numberFormat.format(safeUpper.value)}`,
);

const rootStyle = computed(() => ({
  '--rs-lower': `${lowerPct.value}%`,
  '--rs-upper': `${upperPct.value}%`,
}));

const accessibleLabel = computed(() => props.label ?? ariaLabel.value);
const lowerLabel = computed(
  () =>
    props.lowerAriaLabel ??
    (accessibleLabel.value
      ? `${accessibleLabel.value} minimum`
      : 'Minimum value'),
);
const upperLabel = computed(
  () =>
    props.upperAriaLabel ??
    (accessibleLabel.value
      ? `${accessibleLabel.value} maximum`
      : 'Maximum value'),
);

function commit(next: SliderRange) {
  setCurrent(next);
  // A controlled range only moves when the parent applies the value; if it
  // doesn't, put the native thumbs back where the prop says they are.
  if (isControlled.value) {
    void nextTick(() => {
      for (const [el, shown] of [
        [lowerEl.value, safeLower.value],
        [upperEl.value, safeUpper.value],
      ] as const) {
        if (el && el.value !== String(shown)) el.value = String(shown);
      }
    });
  }
}

function onLowerInput(event: Event) {
  const target = event.target as HTMLInputElement;
  if (locked.value) {
    target.value = String(safeLower.value);
    return;
  }
  const raw = Number(target.value);
  if (dragging && (swap === 'upper' || (safeLower.value === safeUpper.value && raw > safeUpper.value))) {
    swap = 'upper';
    const moved = clamp(Math.max(raw, safeLower.value + gap.value), props.min, props.max);
    if (moved !== safeUpper.value) commit([safeLower.value, moved]);
    target.value = String(safeLower.value);
    return;
  }
  const nextLower = Math.min(raw, safeUpper.value - gap.value);
  const clamped = clamp(nextLower, props.min, props.max);
  if (clamped === safeLower.value) {
    // Keep input visually in sync if it tried to cross the upper thumb.
    target.value = String(safeLower.value);
    return;
  }
  commit([clamped, safeUpper.value]);
}

// The native `change` event fires once a drag or key press has finished:
// the moved thumb's value, kept off its partner as the input handlers do.
function onNativeChange(which: 'lower' | 'upper', event: Event) {
  if (locked.value) return;
  const raw = Number((event.target as HTMLInputElement).value);
  const lo = safeLower.value;
  const hi = safeUpper.value;
  if (swap) {
    emit('valueCommit', [lo, hi]);
    return;
  }
  emit(
    'valueCommit',
    which === 'lower'
      ? [clamp(Math.min(raw, hi - gap.value), props.min, props.max), hi]
      : [lo, clamp(Math.max(raw, lo + gap.value), props.min, props.max)],
  );
}

function onFieldCommit(i: number, n: number) {
  const next: SliderRange =
    i === 0
      ? [clamp(Math.min(n, safeUpper.value - gap.value), props.min, props.max), safeUpper.value]
      : [safeLower.value, clamp(Math.max(n, safeLower.value + gap.value), props.min, props.max)];
  commit(next);
  emit('valueCommit', next);
}

function onUpperInput(event: Event) {
  const target = event.target as HTMLInputElement;
  if (locked.value) {
    target.value = String(safeUpper.value);
    return;
  }
  const raw = Number(target.value);
  if (dragging && (swap === 'lower' || (safeLower.value === safeUpper.value && raw < safeLower.value))) {
    swap = 'lower';
    const moved = clamp(Math.min(raw, safeUpper.value - gap.value), props.min, props.max);
    if (moved !== safeLower.value) commit([moved, safeUpper.value]);
    target.value = String(safeUpper.value);
    return;
  }
  const nextUpper = Math.max(raw, safeLower.value + gap.value);
  const clamped = clamp(nextUpper, props.min, props.max);
  if (clamped === safeUpper.value) {
    target.value = String(safeUpper.value);
    return;
  }
  commit([safeLower.value, clamped]);
}
/** Keys that move a native range input. */
const VALUE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);
function onLockedKey(event: KeyboardEvent) {
  if (locked.value && VALUE_KEYS.has(event.key)) event.preventDefault();
}
</script>

<template>
  <div
    :class="clsx(rangeStyles.root, disabled && rangeStyles.disabled, locked && rangeStyles.readOnly, tooltip && rangeStyles.withTooltip)"
    :data-fill="hasFill ? 'positive' : 'zero'"
    :aria-disabled="disabled || undefined"
    :data-readonly="locked || undefined"
    :style="rootStyle"
    v-bind="restAttrs()"
  >
    <div
      v-if="label != null || $slots.label || showValue"
      :class="rangeStyles.header"
    >
      <!-- The sr-only space makes the accessible name "Label (Optional)". -->
      <label
        v-if="label != null || $slots.label"
        :class="rangeStyles.label"
        :for="lowerId"
      >
        <slot name="label">{{ label }}</slot><template v-if="optional"><span :class="rangeStyles.srOnly">{{ ' ' }}</span><span :class="rangeStyles.optional">(Optional)</span></template>
      </label>
      <span
        v-if="showValue"
        :class="rangeStyles.value"
        aria-hidden="true"
      >
        {{ formattedValue }}
      </span>
    </div>
    <div
      ref="trackRef"
      :class="rangeStyles.track"
      @pointermove="onTrackPointerMove"
      @pointerdown="onTrackPointerDown"
      @mousedown.self.prevent
    >
      <div :class="rangeStyles.trackBg" />
      <div :class="rangeStyles.trackFill" />
      <input
        :id="lowerId"
        ref="lowerEl"
        type="range"
        :class="clsx(rangeStyles.input, rangeStyles.inputLower, lowerRaised && rangeStyles.onTop)"
        :min="min"
        :max="max"
        :step="step"
        :value="safeLower"
        :disabled="disabled || undefined"
        :aria-readonly="locked || undefined"
        :name="name"
        :aria-label="lowerLabel"
        :aria-valuetext="formatThumbValue ? formatThumbValue(safeLower) : undefined"
        @input="onLowerInput"
        @keydown="onLockedKey"
        @change="onNativeChange('lower', $event)"
      />
      <input
        :id="upperId"
        ref="upperEl"
        type="range"
        :class="clsx(rangeStyles.input, rangeStyles.inputUpper)"
        :min="min"
        :max="max"
        :step="step"
        :value="safeUpper"
        :disabled="disabled || undefined"
        :aria-readonly="locked || undefined"
        :name="name"
        :aria-label="upperLabel"
        :aria-valuetext="formatThumbValue ? formatThumbValue(safeUpper) : undefined"
        @input="onUpperInput"
        @keydown="onLockedKey"
        @change="onNativeChange('upper', $event)"
      />
      <template v-if="tooltip">
        <div
          :class="clsx(rangeStyles.tooltip, rangeStyles.tooltipLower)"
          aria-hidden="true"
        >
          {{ formatThumb(safeLower) }}
        </div>
        <div
          :class="clsx(rangeStyles.tooltip, rangeStyles.tooltipUpper)"
          aria-hidden="true"
        >
          {{ formatThumb(safeUpper) }}
        </div>
      </template>
    </div>
    <SliderFields
      v-if="editable"
      :values="[safeLower, safeUpper]"
      :labels="[lowerLabel, upperLabel]"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :read-only="locked"
      @commit="onFieldCommit"
    />
  </div>
</template>
