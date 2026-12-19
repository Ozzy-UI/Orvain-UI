<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { clsx } from 'clsx';
import {
  rangeDrag,
  rangeGrab,
  segmentAtFraction,
  sliderFraction,
  sliderStepKey,
  sliderValueAtFraction,
  trackFraction,
  SLIDER_INSET,
  type RangeKnob,
} from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import { useTrackDrag } from '../../internal/useTrackDrag';
import { useAriaLabel } from '../../internal/useAriaLabel';
import styles from '@orvain/styles/components/Slider/SliderTrack.module.css';
import railStyles from '@orvain/styles/components/Slider/Slider.module.css';
import type { SliderEmits, SliderMarkLabel, SliderProps, SliderRange, SliderThumb, SliderValue } from './types';
import SliderFields from './SliderFields.vue';

export type SliderTrackProps = SliderProps;

/**
 * The track looks (track / slim / thin / segments / fader) on the WAI-ARIA slider engine: `role="slider"` knobs with
 * arrows, Page Up/Down, Home/End and aria-valuetext; a press on the track jumps the nearest knob there and focuses
 * it, a drag follows the pointer (captured); a range knob stops at its partner and `band` drags the fill.
 */
const props = withDefaults(defineProps<SliderTrackProps>(), {
  look: 'track',
  orientation: 'horizontal',
  step: 1,
  minDistance: 0,
  optional: false,
  showValue: true,
  disabled: false,
  readOnly: false,
  snap: false,
  band: false,
  draw: false,
  empty: false,
  editable: false,
  offAtMin: false,
  markStyle: 'dots',
});
const emit = defineEmits<SliderEmits>();
defineSlots<{
  /** Overrides `label`. */
  label?(): unknown;
  /** What sits on the knob (e.g. a riding number). */
  thumbContent?(): unknown;
  /** Drawn in the instrument box under the knobs; `--v` or `--lo` / `--hi` are set on the box. */
  backdrop?(): unknown;
  /** Thin look: what sits under the rail's two ends, spread to the edges. */
  endLabels?(): unknown;
}>();
const { ariaLabel, restAttrs } = useAriaLabel();
defineOptions({ inheritAttrs: false });

const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** Left edge of stop `k` of `n`, with the pointer mapping's inset. */
const stopAt = (k: number, n: number) => `calc(${inset.value}px + (100% - ${inset.value * 2}px) * ${n > 1 ? k / (n - 1) : 0})`;
/** Left edge of a value `f` (0..1) along the track, with the pointer mapping's inset. */
const fracAt = (f: number) => `calc(${inset.value}px + (100% - ${inset.value * 2}px) * ${f})`;

const generated = useId();
const baseId = computed(() => props.id ?? `orvain-slider-${generated}`);
const labelId = computed(() => `${baseId.value}-label`);
const min = computed(() => props.min ?? 0);
// `steps` (or the segments look) makes discrete stops min, min + step, … (0..steps-1 by default).
const max = computed(() => props.max ?? (props.steps != null ? min.value + (Math.max(2, Math.floor(props.steps)) - 1) * props.step : 100));
const count = computed(() => Math.round((max.value - min.value) / props.step) + 1);
const inset = computed(() => props.inset ?? (props.look === 'fader' ? 10 : props.look === 'segments' ? 4 : props.look === 'thin' || props.look === 'meter' || props.look === 'brush' ? 0 : props.look === 'track' && props.trackSize != null ? props.trackSize / 2 : SLIDER_INSET));
// Segments: one per value, or (offAtMin) one fewer, the first value lighting none; `lit` is the last lit one.
const segCount = computed(() => (props.offAtMin ? count.value - 1 : count.value));
// Read-only: focusable and announced, but the value never changes (disabled wins).
const locked = computed(() => props.readOnly && !props.disabled);
const isRange = computed(() => Array.isArray(props.modelValue ?? props.defaultValue));
const vertical = computed(() => props.look === 'fader');
// A thin range stood up: the same engine, measured along y (the lower value at the bottom).
const upright = computed(() => props.look === 'thin' && props.orientation === 'vertical');
const slim = computed(() => props.look === 'slim');
// Meter: a target handle over a meter (the backdrop). It runs on the thin look's engine, on the meter's own scale (0 to max).
const meter = computed(() => props.look === 'meter');
const thin = computed(() => props.look === 'thin' || meter.value);
// Brush: every value is a cell of the track; the lower handle sits before its cell and the upper one after it.
const brush = computed(() => props.look === 'brush' && isRange.value);

const [stored, store] = useControllableState<SliderValue>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? props.min ?? 0,
  name: 'Slider value',
});
const lo = computed(() => (Array.isArray(stored.value) ? clamp(stored.value[0], min.value, max.value) : min.value));
const hi = computed(() => clamp(Array.isArray(stored.value) ? stored.value[1] : stored.value, min.value, max.value));
const single = hi;
let latest: SliderValue = isRange.value ? [lo.value, hi.value] : single.value;
const current = (): SliderValue => (isRange.value ? [lo.value, hi.value] : single.value);

function report(next: SliderValue, thumb: SliderThumb, dir: 1 | -1) {
  latest = next;
  store(next);
  emit('update:modelValue', next);
  emit('valueChange', next, { thumb, dir });
}
/** One thumb: reports only a real change (while `empty`, the first pick always counts). */
function setSingle(v: number) {
  if (v !== single.value || props.empty) report(v, 'single', v > single.value ? 1 : -1);
}
/** A range: every move is reported (with the thumb that moved), as the knobs track the pointer. */
function setRange(a: number, b: number, which: RangeKnob) {
  const d = Math.max(0, props.minDistance);
  const na = which === 'lo' ? Math.min(a, b - d) : a;
  const nb = which === 'hi' ? Math.max(b, na + d) : b;
  const moved = which === 'hi' ? nb - hi.value : na - lo.value;
  const next: SliderRange = [clamp(na, min.value, max.value), clamp(nb, min.value, max.value)];
  report(next, which, moved >= 0 ? 1 : -1);
}
function commit() {
  emit('valueCommit', latest);
}

const trk = ref<HTMLElement>();
const knob = ref<HTMLElement>();
const kLo = ref<HTMLElement>();
const kHi = ref<HTMLElement>();
const held = ref<RangeKnob | null>(null);
let grab = 0;
let anchor: number | null = null;
const cellAt = (f: number) => min.value + segmentAtFraction(f, count.value) * props.step;
const valueAt = (f: number) => min.value + f * (max.value - min.value);
const singleAt = (f: number) =>
  props.look === 'segments' && !props.offAtMin
    ? min.value + segmentAtFraction(f, count.value) * props.step
    : meter.value
      ? clamp(sliderValueAtFraction(f, 0, max.value, props.step), min.value, max.value)
      : sliderValueAtFraction(f, min.value, max.value, props.step);
/** Where a value sits along the track, 0..1: the meter look measures from 0, the meter's own start. */
const fractionOf = (v: number) => sliderFraction(v, meter.value ? 0 : min.value, max.value);
function move(f: number) {
  if (!held.value) return;
  if (brush.value) {
    const v = cellAt(f);
    if (anchor == null) return held.value === 'lo' ? setRange(Math.min(v, hi.value), hi.value, 'lo') : setRange(lo.value, Math.max(v, lo.value), 'hi');
    return report([Math.min(anchor, v), Math.max(anchor, v)], v < anchor ? 'lo' : 'hi', v < anchor ? -1 : 1);
  }
  const [a, b] = rangeDrag(held.value, valueAt(f), grab, lo.value, hi.value, min.value, max.value, props.step);
  setRange(a, b, held.value);
}
const { dragging, handlers } = useTrackDrag({
  fraction: (e) => {
    const r = trk.value?.getBoundingClientRect();
    if (!r) return 0;
    return vertical.value || upright.value ? trackFraction(e.clientY, r.top, r.height, inset.value, true) : trackFraction(e.clientX, r.left, r.width, inset.value);
  },
  ignore: () => props.disabled || locked.value,
  onDown: (e, f) => {
    latest = current();
    if (!isRange.value) {
      emit('draggingChange', true);
      setSingle(singleAt(f));
      (props.look === 'segments' ? trk : knob).value?.focus({ preventScroll: true });
      return;
    }
    const t = e.target as HTMLElement;
    const onKnob = kLo.value?.contains(t) ? 'lo' : kHi.value?.contains(t) ? 'hi' : null;
    let g = rangeGrab(valueAt(f), lo.value, hi.value, onKnob, props.band && !!t.closest(`.${styles.fil}`));
    anchor = null;
    if (brush.value) {
      // A press on a handle moves it; with `draw` a press anywhere else starts a new range there.
      const v = cellAt(f);
      g = { which: onKnob ?? (props.draw ? 'hi' : rangeGrab(v, lo.value, hi.value, null, false).which), grab: 0 };
      if (!onKnob && props.draw) anchor = v;
    }
    held.value = g.which;
    grab = g.grab;
    emit('draggingChange', true);
    emit('activeThumbChange', g.which);
    // Brush: a press on a handle only takes it (its line sits on a cell edge, so moving now would grow the band a day).
    if (!(brush.value && onKnob)) move(f);
    (g.which === 'hi' ? kHi : kLo).value?.focus({ preventScroll: true });
  },
  onMove: (_, f) => {
    if (!isRange.value) setSingle(singleAt(f));
    else move(f);
  },
  onUp: () => {
    if (isRange.value) held.value = null;
    emit('draggingChange', false);
    commit();
  },
});

/** `stepBy` decides where the arrows and Page keys go; Home, End and every other key keep the engine's rules. */
function stepKey(e: KeyboardEvent, v: number, r: Parameters<typeof sliderStepKey>[3]) {
  const dir = /^(Arrow(Right|Up)|PageUp)$/.test(e.key) ? 1 : /^(Arrow(Left|Down)|PageDown)$/.test(e.key) ? -1 : 0;
  if (!props.stepBy || !dir) return sliderStepKey(e.key, e.shiftKey, v, r);
  return clamp(props.stepBy(v, dir, e.key.startsWith('Page') ? 'page' : e.shiftKey ? 'shift' : 'step'), r.lo ?? r.min, r.hi ?? r.max);
}
function onSingleKey(e: KeyboardEvent) {
  if (props.disabled || locked.value) return;
  const stepped = stepKey(e, single.value, { min: min.value, max: max.value, step: props.step, page: props.largeStep });
  // Empty: the first step key picks an end (End the last stop, any other the first) instead of stepping from a value nobody chose.
  const v = (props.empty && stepped != null ? (e.key === 'End' ? max.value : min.value) : stepped) ?? props.extraKey?.(e.key, single.value) ?? null;
  if (v == null) return;
  e.preventDefault();
  latest = current();
  setSingle(clamp(v, min.value, max.value));
  commit();
}
function onRangeKey(which: 'lo' | 'hi', e: KeyboardEvent) {
  if (props.disabled || locked.value) return;
  const d = Math.max(0, props.minDistance);
  const v = which === 'lo' ? lo.value : hi.value;
  const n =
    stepKey(e, v, {
      min: min.value,
      max: max.value,
      step: props.step,
      page: props.largeStep,
      lo: which === 'lo' ? min.value : lo.value + d,
      hi: which === 'lo' ? hi.value - d : max.value,
    }) ??
    props.extraKey?.(e.key, v) ??
    null;
  if (n == null) return;
  e.preventDefault();
  emit('activeThumbChange', which);
  if (which === 'lo') setRange(n, hi.value, 'lo');
  else setRange(lo.value, n, 'hi');
  commit();
}
// markLabels as { value, label } entries: ticks and labels at their own values (not evenly spaced stops).
const valued = computed(() => {
  const m = props.markLabels;
  return m && (props.look === 'track' || props.look === 'thin' || props.look === 'segments') && !isRange.value && m.length > 0 && typeof m[0] !== 'string' ? (m as readonly SliderMarkLabel[]) : null;
});
const valuedFrac = (v: number) => (max.value > min.value ? Math.max(0, Math.min(1, (v - min.value) / (max.value - min.value))) : 0);
function pickValue(v: number) {
  if (locked.value) return;
  latest = current();
  setSingle(clamp(v, min.value, max.value));
  knob.value?.focus();
  commit();
}
function pick(k: number) {
  if (locked.value) return;
  latest = current();
  setSingle(min.value + k * props.step);
  knob.value?.focus();
  commit();
}
function onFieldCommit(i: number, n: number) {
  latest = current();
  if (!isRange.value) setSingle(n);
  else if (i === 0) setRange(Math.min(n, hi.value), hi.value, 'lo');
  else setRange(lo.value, Math.max(n, lo.value), 'hi');
  commit();
}

// Names: a range's knobs are "<label> minimum" / "<label> maximum", as on the rail.
const accessible = computed(() => props.label ?? ariaLabel.value);
const lowerLabel = computed(() => props.lowerAriaLabel ?? (accessible.value ? `${accessible.value} minimum` : 'Minimum value'));
const upperLabel = computed(() => props.upperAriaLabel ?? (accessible.value ? `${accessible.value} maximum` : 'Maximum value'));
const hasLabel = (slots: Record<string, unknown>) => props.label != null || !!slots.label;
// Empty: never a number. Without `emptyValueText` the thumb's name stands in (a dash when it has no text name).
const emptyText = computed(() => props.emptyValueText ?? accessible.value ?? '–');
const text = (n: number) =>
  props.empty && !isRange.value ? emptyText.value : props.formatThumbValue ? props.formatThumbValue(n) : !isRange.value && props.formatValue ? props.formatValue(n) : undefined;
const markCount = computed(() => (props.marks === true ? count.value : typeof props.marks === 'number' ? props.marks : 0));
const idx = computed(() => Math.round((single.value - min.value) / props.step));
const lit = computed(() => (props.offAtMin ? idx.value - 1 : idx.value));
/** Thin: ticks only between the rail's ends (its ends are the first and last stop). */
const showMark = (k: number) => !thin.value || (k > 0 && k < markCount.value - 1);
// Ruler (track look): the marks draw as ticks under the track, not dots in it.
const ruler = computed(() => props.markStyle === 'ruler' && props.look === 'track' && !isRange.value);
// Bands (segments look, ruler): each labelled band of values under a bracket across its segments.
const bands = computed(() => (props.markStyle === 'ruler' && props.look === 'segments' && valued.value && valued.value.every((m) => m.band) ? valued.value : null));
const segAt = (v: number) => Math.round((v - min.value) / props.step) - (props.offAtMin ? 1 : 0);
function bandStyle(m: SliderMarkLabel) {
  const n = segCount.value;
  const a = Math.max(0, segAt(m.band![0]));
  const b = Math.min(n - 1, segAt(m.band![1]));
  return { left: `calc(var(--_sg) + (100% - var(--_sg)) * ${a / n})`, width: `calc((100% - var(--_sg)) * ${(b - a + 1) / n} - var(--_sg))` };
}
const bandOn = (m: SliderMarkLabel) => single.value > min.value && single.value >= m.band![0] && single.value <= m.band![1];
const nearest = computed(() => {
  const v = valued.value;
  return v ? v.reduce((b, m) => (Math.abs(m.value - single.value) < Math.abs(b.value - single.value) ? m : b), v[0]!) : null;
});
const rulerMajor = (k: number) => {
  const n = markCount.value;
  const v = n > 1 ? min.value + ((max.value - min.value) * k) / (n - 1) : min.value;
  return valued.value?.some((m) => Math.abs(m.value - v) < props.step / 2) ?? false;
};
const shown = computed(() =>
  isRange.value
    ? props.formatValue
      ? props.formatValue([lo.value, hi.value])
      : `${numberFormat.format(lo.value)} – ${numberFormat.format(hi.value)}`
    : props.empty
      ? (props.emptyValueText ?? '–')
      : props.formatValue
        ? props.formatValue(single.value)
        : numberFormat.format(single.value),
);
const rangeVars = computed(() => ({
  '--lo': brush.value ? (lo.value - min.value) / props.step / count.value : meter.value ? 0 : sliderFraction(isRange.value ? lo.value : min.value, min.value, max.value),
  '--hi': brush.value ? ((hi.value - min.value) / props.step + 1) / count.value : fractionOf(hi.value),
}));
const singleVar = computed(() => ({ '--v': sliderFraction(single.value, min.value, max.value) }));
const sized = computed(() => (props.thumbSize != null ? { '--_ks': `${props.thumbSize}px` } : {}));
const wide = computed(() => props.thumbWidth != null);
const hiddenValues = computed(() => (isRange.value ? [lo.value, hi.value] : [single.value]));
</script>

<template>
  <div
    :class="clsx(styles.slw, $slots.backdrop && styles.inst, disabled && styles.disabled, locked && styles.readOnly)"
    :data-readonly="locked || undefined"
    :style="$slots.backdrop ? (isRange || slim || thin ? rangeVars : singleVar) : undefined"
    :aria-disabled="disabled || undefined"
    v-bind="restAttrs()"
  >
    <div v-if="hasLabel($slots)" :class="clsx(railStyles.header, styles.head)">
      <span :id="labelId" :class="railStyles.label"><slot name="label">{{ label }}</slot><template v-if="optional"><span :class="railStyles.srOnly">{{ ' ' }}</span><span :class="railStyles.optional">(Optional)</span></template></span>
      <span v-if="showValue" :class="railStyles.value" aria-hidden="true">{{ shown }}</span>
    </div>
    <slot name="backdrop" />
      <div
        v-if="look === 'segments'"
        ref="trk"
        :class="segmentHeights ? styles.stair : styles.segs"
        role="slider"
        :tabindex="disabled ? -1 : 0"
        :aria-label="hasLabel($slots) ? undefined : ariaLabel"
        :aria-labelledby="hasLabel($slots) ? labelId : ariaLabelledby"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-valuenow="single"
        :aria-valuetext="text(single)"
        :aria-disabled="disabled || undefined"
        :aria-readonly="locked || undefined"
        v-bind="handlers"
        @keydown="onSingleKey"
      >
        <i
          v-for="k in segCount"
          :key="k"
          :class="clsx(k - 1 <= lit && styles.on, k - 1 === Math.max(lit, 0) && styles.fo)"
          :data-edge="k - 1 === lit ? '' : undefined"
          :style="{ '--n': k - 1, ...(segmentHeights ? { '--h': `${segmentHeights[k - 1]}px` } : {}) }"
        />
      </div>
      <div
        v-else-if="vertical"
        ref="trk"
        :class="clsx(styles.ftrk, dragging && styles.drag)"
        :style="singleVar"
        v-bind="handlers"
      >
        <span :class="styles.fil" />
        <span :class="styles.ticks" aria-hidden="true"><i v-for="k in 5" :key="k" /></span>
        <span
          ref="knob"
          :class="styles.hnd"
          role="slider"
          :tabindex="disabled ? -1 : 0"
          aria-orientation="vertical"
          :aria-label="hasLabel($slots) ? undefined : ariaLabel"
          :aria-labelledby="hasLabel($slots) ? labelId : ariaLabelledby"
          :aria-valuemin="min"
          :aria-valuemax="max"
          :aria-valuenow="single"
          :aria-valuetext="text(single)"
          :aria-disabled="disabled || undefined"
          :aria-readonly="locked || undefined"
          @keydown="onSingleKey"
        />
      </div>
      <div
        v-else-if="isRange || slim || thin"
        ref="trk"
        :class="clsx(styles.trk, styles.rng, slim && styles.slim, thin && styles.thin, meter && styles.meter, brush && styles.brush, upright && styles.vert, band && isRange && styles.band, thumbSize != null && styles.sized, dragging && styles.drag, dragging && held === 'band' && styles.dragBand)"
        :style="{ ...rangeVars, ...(thin ? { '--_in': `${inset}px` } : {}), ...sized }"
        :role="isRange ? 'group' : undefined"
        :aria-label="isRange ? accessible : undefined"
        v-bind="handlers"
      >
        <span :class="styles.fil" />
        <span v-if="markCount && !ruler" :class="styles.dots" aria-hidden="true">
          <template v-for="k in markCount" :key="k"><i v-if="showMark(k - 1)" :class="k - 1 < idx ? styles.on : undefined" :style="{ left: stopAt(k - 1, markCount) }" /></template>
        </span>
        <span v-if="valued && !markCount && !ruler" :class="styles.dots" aria-hidden="true">
          <i v-for="(m, k) in valued" :key="k" :class="m.value <= single ? styles.on : undefined" :style="{ left: fracAt(valuedFrac(m.value)) }" />
        </span>
        <template v-if="isRange">
          <span
            ref="kLo"
            :class="clsx(styles.knob, styles.kLo)"
            role="slider"
            :tabindex="disabled ? -1 : 0"
            :aria-label="lowerLabel"
            :aria-orientation="upright ? 'vertical' : undefined"
            :aria-valuemin="min"
            :aria-valuemax="hi"
            :aria-valuenow="lo"
            :aria-valuetext="text(lo)"
            :aria-disabled="disabled || undefined"
            :aria-readonly="locked || undefined"
            @keydown="onRangeKey('lo', $event)"
            @focus="emit('activeThumbChange', 'lo')"
            @blur="emit('activeThumbChange', null)"
          />
          <span
            ref="kHi"
            :class="clsx(styles.knob, styles.kHi)"
            role="slider"
            :tabindex="disabled ? -1 : 0"
            :aria-label="upperLabel"
            :aria-orientation="upright ? 'vertical' : undefined"
            :aria-valuemin="lo"
            :aria-valuemax="max"
            :aria-valuenow="hi"
            :aria-valuetext="text(hi)"
            :aria-disabled="disabled || undefined"
            :aria-readonly="locked || undefined"
            @keydown="onRangeKey('hi', $event)"
            @focus="emit('activeThumbChange', 'hi')"
            @blur="emit('activeThumbChange', null)"
          />
        </template>
        <span
          v-else
          ref="knob"
          :class="clsx(styles.knob, styles.kHi)"
          role="slider"
          :tabindex="disabled ? -1 : 0"
          :aria-label="hasLabel($slots) ? undefined : ariaLabel"
          :aria-labelledby="hasLabel($slots) ? labelId : ariaLabelledby"
          :aria-valuemin="min"
          :aria-valuemax="max"
          :aria-valuenow="single"
          :aria-valuetext="text(single)"
          :aria-disabled="disabled || undefined"
          :aria-readonly="locked || undefined"
          @keydown="onSingleKey"
        ><slot name="thumbContent" /></span>
        <span v-if="thin && $slots.endLabels" :class="styles.ends" aria-hidden="true"><slot name="endLabels" /></span>
      </div>
      <div
        v-else
        ref="trk"
        :class="clsx(styles.trk, wide && styles.wide, thumbSize != null && styles.sized, trackSize != null && styles.tsz, empty && styles.empty, dragging && !snap && styles.drag)"
        :style="{ ...singleVar, ...(wide ? { '--_kw': `${thumbWidth}px` } : {}), ...(trackSize != null ? { '--_ts': `${trackSize}px` } : {}), ...sized }"
        v-bind="handlers"
      >
        <span :class="styles.fil" />
        <span v-if="markCount && !ruler" :class="styles.dots" aria-hidden="true">
          <template v-for="k in markCount" :key="k"><i v-if="showMark(k - 1)" :class="k - 1 < idx ? styles.on : undefined" :style="{ left: stopAt(k - 1, markCount) }" /></template>
        </span>
        <span v-if="valued && !markCount && !ruler" :class="styles.dots" aria-hidden="true">
          <i v-for="(m, k) in valued" :key="k" :class="m.value <= single ? styles.on : undefined" :style="{ left: fracAt(valuedFrac(m.value)) }" />
        </span>
        <span
          ref="knob"
          :class="styles.knob"
          role="slider"
          :tabindex="disabled ? -1 : 0"
          :aria-label="hasLabel($slots) ? undefined : ariaLabel"
          :aria-labelledby="hasLabel($slots) ? labelId : ariaLabelledby"
          :aria-valuemin="min"
          :aria-valuemax="max"
          :aria-valuenow="single"
          :aria-valuetext="text(single)"
          :aria-disabled="disabled || undefined"
          :aria-readonly="locked || undefined"
          @keydown="onSingleKey"
        ><slot v-if="!empty" name="thumbContent" /></span>
      </div>
    <span v-if="ruler" :class="styles.ruler" aria-hidden="true">
      <i v-for="k in markCount" :key="k" :class="rulerMajor(k - 1) ? styles.mj : undefined" :style="{ left: stopAt(k - 1, markCount) }" />
    </span>
    <div v-if="bands" :class="styles.bands" aria-hidden="true">
      <span v-for="(m, k) in bands" :key="k" :class="bandOn(m) ? styles.on : undefined" :style="bandStyle(m)">{{ m.label }}</span>
    </div>
    <div v-else-if="valued" :class="clsx(styles.names, styles.valued, thin && styles.edge, ruler && styles.ruled)" aria-hidden="true">
      <button
        v-for="(m, k) in valued"
        :key="k"
        type="button"
        tabindex="-1"
        dir="auto"
        :disabled="disabled || undefined"
        :class="clsx((ruler ? m === nearest : Math.abs(m.value - single) < step / 2) && styles.on, m.value <= min && styles.lo, m.value >= max && styles.hi)"
        :style="{ left: fracAt(valuedFrac(m.value)) }"
        @click="pickValue(m.value)"
      >{{ m.label }}</button>
    </div>
    <div v-else-if="markLabels && look === 'track' && !isRange" :class="clsx(styles.names, styles.fit)" aria-hidden="true">
      <button
        v-for="(n, k) in (markLabels as readonly string[])"
        :key="k"
        type="button"
        tabindex="-1"
        :disabled="disabled || undefined"
        :class="k === idx ? styles.on : undefined"
        :style="{ left: stopAt(k, markLabels.length) }"
        @click="pick(k)"
      >{{ n }}</button>
    </div>
    <template v-if="name != null && !(empty && !isRange)">
      <input v-for="(v, i) in hiddenValues" :key="i" type="hidden" :name="name" :value="v">
    </template>
    <SliderFields
      v-if="editable"
      :values="hiddenValues"
      :labels="isRange ? [lowerLabel, upperLabel] : [accessible ?? '']"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :read-only="locked"
      @commit="onFieldCommit"
    />
  </div>
</template>
