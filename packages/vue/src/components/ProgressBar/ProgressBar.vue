<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useAttrs, useId, useSlots, watch } from 'vue';
import { clsx } from 'clsx';
import { chartColorVar, limitBarPercent, type ChartPaint, type ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ProgressBar/ProgressBar.module.css';
import type {
  ProgressBarGhostStyle,
  ProgressBarRemainderStyle,
  ProgressBarRole,
  ProgressBarScale,
  ProgressBarSegmentShape,
  ProgressBarSize,
  ProgressBarThreshold,
  ProgressBarTimerDirection,
  ProgressBarTrack,
  ProgressBarValue,
  ProgressIntent,
} from './types';

export type {
  ProgressBarRemainderStyle,
  ProgressBarRole,
  ProgressBarScale,
  ProgressBarSegmentShape,
  ProgressBarSize,
  ProgressBarThreshold,
  ProgressBarTimerDirection,
  ProgressBarTrack,
  ProgressBarValue,
  ProgressIntent,
} from './types';

export interface ProgressBarProps {
  /** Current value along `[0, max]`. Clamped for display. With `values`, `range` or a timer it is still the value the bar reports. */
  value: number;
  /** Maximum value. Defaults to 100. */
  max?: number;
  /** Accessible role (default `progressbar`); `meter` for a reading in a known range (usage, a lab result). */
  role?: ProgressBarRole;
  /** Draws the bar as this many separate dashes, filled left to right
   *  (orvain.dev "Processing panel", design-approved). Unset = one solid bar. */
  segments?: number;
  /** With `segments`: short dashes (default `dash`) or narrow upright ticks (`tick`, a tick meter). */
  segmentShape?: ProgressBarSegmentShape;
  /** With `segments`: draws the last lit segment taller, as a "now" mark (default false). */
  highlightLast?: boolean;
  /** Fill colour by meaning (default `brand`). `color`, `thresholds` and `overColor` win over it. */
  intent?: ProgressIntent;
  /** Fill colour: a chart colour or a `var(--…)` paint. Wins over `intent`. */
  color?: ChartPaint;
  /** Colour steps: the highest step at or below `value` paints the fill. Wins over `color`. */
  thresholds?: ProgressBarThreshold[];
  /** Fill colour once `value` is above `max` (over the limit); the bar then shows full. */
  overColor?: ChartPaint;
  /** Texture of the unfilled part, or of the unlit dashes (`hatch`, `stripes`, `dots`, `gradient`). */
  remainderTexture?: ChartTexture;
  /**
   * Look of the unfilled part of a solid bar: `solid` (default, the flat track) or `striped`
   * (thin diagonal stripes in the neutral overlay, from the end of the fill to the end of the
   * track; none at 100%). `remainderTexture` wins when both are set. Ignored with `segments`
   * and `indeterminate`.
   */
  remainderStyle?: ProgressBarRemainderStyle;
  /** Draws a target marker across the bar at this value. */
  target?: number;
  /** Text over the target marker (e.g. "Goal"); it also describes the bar. */
  targetLabel?: string;
  /** Bar thickness (default: 6px bar, 4px dashes, 20px ticks). */
  size?: ProgressBarSize;
  /** Track tone: `light` (default, 6% ink) or `soft` (8% ink). */
  track?: ProgressBarTrack;
  /**
   * Text above the bar, on the start side; it also names the bar. The `label`
   * slot takes rich content and names the bar by reference.
   */
  label?: string;
  /** Shows the value text above the bar, on the end side (default false). */
  showValue?: boolean;
  /** Text under the start of the bar ("$4,120 spent"); the bar is described by it. */
  startLabel?: string;
  /** Text under the end of the bar ("$6,000 budget"); the bar is described by it. */
  endLabel?: string;
  /** Formats the value text (`showValue`, and `aria-valuetext`). Default: a rounded percentage. */
  formatValue?: (value: number, max: number) => string;
  /** Unknown progress: an animated sweep instead of the fill; `value` is ignored (default false). */
  indeterminate?: boolean;
  /**
   * A stacked fill: the parts are drawn one after another along the track, each `value / max`
   * wide, in its own colour. `--progress-bar-gap` sets a gap between parts (default none) and
   * `--progress-bar-part-radius` the radius where parts meet (default square); the outer ends take
   * the bar's radius. Replaces the single fill.
   */
  values?: ProgressBarValue[];
  /** A band from `range[0]` to `range[1]` (a normal range) instead of the fill. */
  range?: [number, number];
  /** A dot at this value, ringed in the surface (e.g. a reading on its `range`). */
  marker?: number;
  /**
   * Timer mode: the fill runs from full to empty (or empty to full with `timerDirection="up"`) in
   * this many milliseconds, then `complete` is emitted. A new `duration` restarts it. With reduced
   * motion the fill steps once a second instead of sliding.
   */
  duration?: number;
  /** Timer mode direction (default `down`). */
  timerDirection?: ProgressBarTimerDirection;
  /** Timer mode: holds the countdown where it is (the fill dims). */
  paused?: boolean;
  /** What you have now, drawn over the start of the fill in a faint tone (`--progress-bar-from`); with `grow` the fill grows out of it. */
  from?: number;
  /**
   * A change not confirmed yet: above `value` a lighter part from `value` to `pending`; below it the
   * part that leaves, striped. The fill then ends at the lower of the two.
   */
  pending?: number;
  /** A small ringed tick at this value (where your team sits). `--progress-bar-mark` paints it, `--progress-bar-mark-ring` rings it. */
  mark?: number;
  /** The fill grows from `from` (or the start) when the bar first shows (default false; none with reduced motion). */
  grow?: boolean;
  /** Where values sit along the track (default `linear`); `log` keeps small values apart. */
  scale?: ProgressBarScale;
  /**
   * A preview of a change, drawn without moving the fill: a number is the value the bar would
   * reach (above the value a pale part after the fill, below it the end of the fill struck out);
   * a `[from, to]` pair is a preview anywhere on the track. Works on a plain bar and with `values`.
   * `--progress-bar-ghost` paints it, `--progress-bar-ghost-edge` draws a divider at its start.
   */
  ghost?: number | [number, number];
  /** Look of the `ghost` (default `soft`, a pale fill); `striped` draws diagonal stripes. */
  ghostStyle?: ProgressBarGhostStyle;
  /** With `values`: the index of a part to pick out; the others dim (`--progress-bar-dim`). */
  highlightPart?: number | null;
  /**
   * Drives the fill from a CSS custom property: the name of a property (`--p`) that holds the
   * fill's share, 0 to 1, set on the bar or any parent. The fill follows it at once, so a block can
   * move it every frame with `style.setProperty` and no re-render. `value` still gives the aria
   * values (and the fill until the property is set). Plain bars only.
   */
  valueVar?: string;
  /** The element the bar is built from (default `div`). `span` lets the bar sit inside a button or a line of text. */
  as?: 'div' | 'span';
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<ProgressBarProps>(), {
  max: 100,
  segments: undefined,
  segmentShape: 'dash',
  highlightLast: false,
  intent: 'brand',
  color: undefined,
  thresholds: undefined,
  overColor: undefined,
  remainderTexture: undefined,
  remainderStyle: 'solid',
  target: undefined,
  targetLabel: undefined,
  size: undefined,
  track: 'light',
  label: undefined,
  showValue: false,
  startLabel: undefined,
  endLabel: undefined,
  formatValue: undefined,
  indeterminate: false,
  role: 'progressbar',
  values: undefined,
  range: undefined,
  marker: undefined,
  duration: undefined,
  timerDirection: 'down',
  paused: false,
  from: undefined,
  pending: undefined,
  mark: undefined,
  grow: false,
  scale: 'linear',
  ghost: undefined,
  ghostStyle: 'soft',
  highlightPart: undefined,
  valueVar: undefined,
  as: 'div',
});

const emit = defineEmits<{
  /** Timer mode: the time ran out. */
  complete: [];
}>();

defineSlots<{
  /** Rich text above the bar; the bar is then named by it. */
  label?(): unknown;
  /** Extra layers drawn inside the track, under the fill (a forecast ghost, a sweep). Decorative. */
  default?(): unknown;
}>();

const attrs = useAttrs();
const slots = useSlots();
const uid = useId();

const INTENT_CLASS: Record<ProgressIntent, string | undefined> = {
  brand: undefined,
  success: styles.intentSuccess,
  warning: styles.intentWarning,
  error: styles.intentError,
  neutral: styles.intentNeutral,
  ink: styles.intentInk,
};

const SIZE_CLASS: Record<ProgressBarSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  '2': styles.size2,
  '3': styles.size3,
  '8': styles.size8,
  '24': styles.size24,
};

/** A part's paint for an intent (the same tokens as the intent classes). */
const INTENT_PAINT: Record<ProgressIntent, string> = {
  brand: 'var(--orvain-color-brand-surface-base)',
  success: 'var(--orvain-color-success-surface-meter)',
  warning: 'var(--orvain-color-warning-surface-meter)',
  error: 'var(--orvain-color-error-surface-meter)',
  neutral: 'var(--orvain-color-content-secondary)',
  ink: 'var(--orvain-color-content-primary)',
};

const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: texture.hatch,
  stripes: texture.stripes,
  dots: texture.dots,
  gradient: texture.gradient,
};

const clamp = (n: number, min: number, max: number): number =>
  n < min ? min : n > max ? max : n;

/** Share of the track (0 to 100) at `v`, on the linear or the log scale. */
function place(v: number, max: number, scale: ProgressBarScale = 'linear'): number {
  if (scale === 'log') return limitBarPercent(v, max, 'log');
  if (Number.isNaN(v)) return 0;
  return (clamp(v, 0, max) * 100) / max;
}

const safeMax = computed(() => (props.max > 0 ? props.max : 100));
const clamped = computed(() => clamp(props.value, 0, safeMax.value));
const at = (v: number) => place(v, safeMax.value, props.scale);

const timer = computed(() => props.duration != null && props.duration >= 0 && !props.indeterminate);
const parts = computed(() => (props.values && props.values.length > 0 && props.segments == null ? props.values : undefined));
const banded = computed(() => props.range != null && !parts.value && props.segments == null);
const plain = computed(() => !parts.value && !banded.value && props.segments == null);
const total = computed(() => (parts.value ? parts.value.reduce((sum, p) => sum + Math.max(0, p.value), 0) : props.value));
const pct = computed(() => (parts.value ? place(total.value, safeMax.value) : at(props.value)));
const hasPending = computed(() => plain.value && !timer.value && props.pending != null && Number.isFinite(props.pending));
const pendingPct = computed(() => (hasPending.value ? at(props.pending!) : 0));
const fillPct = computed(() => (hasPending.value ? Math.min(pct.value, pendingPct.value) : pct.value));
const fromPct = computed(() => (plain.value && props.from != null ? Math.min(at(props.from), pct.value) : undefined));
const growing = computed(() => plain.value && props.grow && !timer.value && !props.indeterminate);
const driven = computed(() => plain.value && !!props.valueVar && !timer.value && !props.indeterminate);
// ghost: a preview from the end of the fill to a value, or between two values.
const hasGhost = computed(() => props.ghost != null && (plain.value || !!parts.value) && !timer.value && !props.indeterminate);
const ghostEnds = computed<readonly [number, number] | undefined>(() => {
  const g = props.ghost;
  if (!hasGhost.value || g == null) return undefined;
  if (Array.isArray(g)) return [at(Math.min(g[0], g[1])), at(Math.max(g[0], g[1]))];
  return [Math.min(pct.value, at(g)), Math.max(pct.value, at(g))];
});
const ghostCut = computed(() => hasGhost.value && typeof props.ghost === 'number' && at(props.ghost) < pct.value);
const ghostStyleVars = computed(() =>
  ghostEnds.value ? { insetInlineStart: `${ghostEnds.value[0]}%`, width: `${ghostEnds.value[1] - ghostEnds.value[0]}%` } : undefined,
);
const ghostEmpty = computed(() => !ghostEnds.value || ghostEnds.value[1] - ghostEnds.value[0] <= 0);
const picked = computed(() =>
  parts.value && props.highlightPart != null && props.highlightPart >= 0 && props.highlightPart < parts.value.length
    ? props.highlightPart
    : undefined,
);
const partFillStyle = (f: number) => ({ width: `${clamp(f, 0, 1) * 100}%` });
const silent = computed(() => props.indeterminate || timer.value);
const hasMarker = computed(() => props.marker !== undefined && Number.isFinite(props.marker));
const hasMark = computed(() => plain.value && props.mark !== undefined && Number.isFinite(props.mark));
const bandStyle = computed(() => {
  const [a, b] = props.range ?? [0, 0];
  const lo = at(Math.min(a, b));
  return { insetInlineStart: `${lo}%`, width: `${at(Math.max(a, b)) - lo}%` };
});
const partsText = computed(() =>
  parts.value?.some((p) => p.label)
    ? parts.value.map((p) => `${p.label ?? ''} ${Math.round(place(p.value, safeMax.value))}%`.trim()).join(', ')
    : undefined,
);
const partShown = computed(() => (parts.value ?? []).map((p) => p.value > 0));
function partClass(p: ProgressBarValue): string {
  return clsx(styles.part, p.className);
}
function partStyle(p: ProgressBarValue): Record<string, string> {
  const paint = p.color ? chartColorVar(p.color) : p.intent ? INTENT_PAINT[p.intent] : undefined;
  return { width: `${place(p.value, safeMax.value)}%`, ...(paint ? { '--pb-part': paint } : {}) };
}

// Timer: `complete` after `duration` ms of unpaused time; a new `duration` starts over.
let left = 0;
let started = 0;
let handle: ReturnType<typeof setTimeout> | undefined;
function stopTimer() {
  if (handle === undefined) return;
  clearTimeout(handle);
  handle = undefined;
  left = Math.max(0, left - (Date.now() - started));
}
function runTimer() {
  if (!timer.value || props.paused || left <= 0 || handle !== undefined) return;
  started = Date.now();
  handle = setTimeout(() => {
    handle = undefined;
    left = 0;
    emit('complete');
  }, left);
}
function startTimer() {
  stopTimer();
  left = timer.value ? props.duration! : 0;
  runTimer();
}
onMounted(startTimer);
watch(() => [timer.value, props.duration] as const, startTimer);
watch(
  () => props.paused,
  (p) => (p ? stopTimer() : runTimer()),
);
onBeforeUnmount(stopTimer);
const fillKey = computed(() => (timer.value ? `${props.duration}-${props.timerDirection}` : 'fill'));

/** Paint of the fill: over the limit, then the thresholds, then `color` (none = the intent). */
const paint = computed<ChartPaint | undefined>(() => {
  if (props.overColor && props.value > safeMax.value) return props.overColor;
  let hit: ProgressBarThreshold | undefined;
  for (const t of props.thresholds ?? []) if (props.value >= t.value && (!hit || t.value >= hit.value)) hit = t;
  return hit ? hit.color : props.color;
});
const over = computed(() => props.overColor !== undefined && props.value > safeMax.value);
const formatted = computed(() => props.formatValue !== undefined);
const valueText = computed(() =>
  props.formatValue ? props.formatValue(props.value, safeMax.value) : (partsText.value ?? `${Math.round(pct.value)}%`),
);

// With a text row the bar sits in a wrapper that takes the native attributes.
// Getters, not computed: neither attrs keys nor slot presence is reactive.
const hasLabel = () => props.label != null || !!slots.label;
const textRow = () => hasLabel() || props.showValue;
const hasEnds = () => props.startLabel != null || props.endLabel != null;
const head = () => textRow() || hasEnds();
const startId = `${uid}-start`;
const endId = `${uid}-end`;
const labelId = `${uid}-label`;
const ariaLabelAttr = () => attrs['aria-label'] as string | undefined;
const ariaLabelledbyAttr = () => attrs['aria-labelledby'] as string | undefined;
// Rich label content can't go in aria-label, so the bar points at the visible label instead.
const namedBySlot = () => head() && !!slots.label && !ariaLabelAttr() && !ariaLabelledbyAttr();
const ariaLabel = () =>
  ariaLabelAttr() ??
  (head() && !ariaLabelledbyAttr() && !slots.label && props.label != null ? props.label : undefined);
const ariaLabelledby = () => ariaLabelledbyAttr() ?? (namedBySlot() ? labelId : undefined);

const hasTarget = computed(() => props.target !== undefined && Number.isFinite(props.target));
const targetId = `${uid}-target`;
const ariaDescribedby = () =>
  clsx(
    attrs['aria-describedby'] as string | undefined,
    hasTarget.value && props.targetLabel && targetId,
    props.startLabel != null && startId,
    props.endLabel != null && endId,
  ) || undefined;

const remainderClass = computed(() =>
  props.remainderTexture ? TEXTURE_CLASS[props.remainderTexture] : undefined,
);
const striped = computed(
  () =>
    props.remainderStyle === 'striped' &&
    !remainderClass.value &&
    !props.indeterminate &&
    props.segments == null &&
    !banded.value &&
    !timer.value,
);
const stripesStyle = computed(() => ({
  insetInlineStart: `max(0px, calc(${pct.value}% - var(--pb-size, var(--pb-height))))`,
}));
const segmentCount = computed(() => (props.segments != null && props.segments > 0 ? Math.round(props.segments) : 0));
const filledSegments = computed(() => Math.round((pct.value / 100) * (props.segments ?? 0)));
const ticks = computed(() => segmentCount.value > 0 && props.segmentShape === 'tick');
const fillStyle = computed(() => ({ width: `${fillPct.value}%` }));

const vars = computed(() => {
  const out: Record<string, string> = {};
  if (paint.value) out['--pb-fill'] = chartColorVar(paint.value);
  if (hasTarget.value) out['--pb-target'] = `${at(props.target!)}%`;
  if (timer.value) {
    out['--pb-duration'] = `${props.duration}ms`;
    out['--pb-steps'] = `${Math.max(1, Math.ceil(props.duration! / 1000))}`;
  }
  if (growing.value) out['--pb-grow-from'] = `${fromPct.value ?? 0}%`;
  if (driven.value) out['--pb-driven'] = `var(${props.valueVar}, ${pct.value / 100})`;
  return Object.keys(out).length ? out : undefined;
});

const NAMING = new Set(['aria-label', 'aria-labelledby', 'aria-describedby']);
const otherAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([k]) => !NAMING.has(k)));
const barAttrs = () => {
  if (head()) return {};
  const { class: _class, style: _style, ...rest } = otherAttrs();
  return rest;
};

const barClass = () =>
  clsx(
    styles.root,
    props.segments != null && styles.segmented,
    ticks.value && styles.ticks,
    parts.value && styles.stacked,
    timer.value && styles.timer,
    growing.value && styles.grow,
    driven.value && styles.driven,
    INTENT_CLASS[props.intent],
    props.size && SIZE_CLASS[props.size],
    props.track === 'soft' && styles.trackSoft,
    hasTarget.value && styles.hasTarget,
    (hasMarker.value || hasMark.value) && styles.hasMarker,
    striped.value && styles.striped,
    props.as === 'span' && styles.asSpan,
  );

function segmentClass(i: number): string {
  const on = i < filledSegments.value;
  const now = props.highlightLast && on && i === filledSegments.value - 1;
  return clsx(styles.segment, on && styles.segmentOn, now && styles.segmentLast, !on && remainderClass.value);
}
function tickClass(i: number): string {
  const on = i < filledSegments.value;
  return clsx(styles.tick, on && styles.segmentOn, props.highlightLast && on && i === filledSegments.value - 1 && styles.segmentLast);
}
</script>

<template>
  <component :is="as" v-if="head()" v-bind="otherAttrs()" :class="styles.field">
    <component :is="as" v-if="textRow()" :class="styles.header">
      <span v-if="hasLabel()" :id="namedBySlot() ? labelId : undefined" :class="styles.label">
        <slot name="label">{{ label }}</slot>
      </span>
      <span v-else />
      <span v-if="showValue && !silent" :class="styles.value">{{ valueText }}</span>
    </component>
    <component :is="as"
      :role="role"
      :aria-valuenow="silent ? undefined : clamped"
      :aria-valuemin="0"
      :aria-valuemax="safeMax"
      :aria-valuetext="!silent && (formatted || showValue || partsText) ? valueText : undefined"
      :aria-busy="indeterminate || undefined"
      :aria-label="ariaLabel()"
      :aria-labelledby="ariaLabelledby()"
      :aria-describedby="ariaDescribedby()"
      :data-intent="intent === 'brand' ? undefined : intent"
      :data-size="size"
      :data-track="track === 'light' ? undefined : track"
      :data-remainder="striped ? 'striped' : undefined"
      :data-over="over || undefined"
      :data-timer="timer ? timerDirection : undefined"
      :data-paused="timer && paused ? true : undefined"
      :data-highlight="picked != null ? '' : undefined"
      :class="barClass()"
      :style="vars"
    >
      <template v-if="segmentCount > 0">
        <template v-if="ticks">
          <span v-for="i in segmentCount" :key="i" :class="tickClass(i - 1)" />
        </template>
        <template v-else>
          <span v-for="i in segmentCount" :key="i" :class="segmentClass(i - 1)" />
        </template>
      </template>
      <template v-else>
        <span v-if="striped && pct < 100" :class="styles.stripes" aria-hidden="true" :style="stripesStyle" />
        <span
          v-if="remainderClass && !indeterminate && pct < 100"
          :class="clsx(styles.remainder, remainderClass)"
          :style="{ insetInlineStart: `${pct}%` }"
        />
        <template v-if="parts">
          <slot />
          <span
            v-for="(p, i) in parts"
            :key="i"
            :class="partClass(p)"
            :data-first="i === partShown.indexOf(true) || undefined"
            :data-last="i === partShown.lastIndexOf(true) || undefined"
            :data-fill="p.fill != null ? '' : undefined"
            :data-on="i === picked ? '' : undefined"
            :style="partStyle(p)"
          >
            <span v-if="p.fill != null" :class="styles.partFill" :style="partFillStyle(p.fill)" />
          </span>
        </template>
        <template v-else-if="banded">
          <span :class="styles.band" :style="bandStyle" />
          <slot />
        </template>
        <template v-else>
          <slot />
          <component :is="as"
            :key="fillKey"
            :class="clsx(styles.fill, indeterminate && styles.indeterminate)"
            :style="indeterminate || timer || driven ? undefined : fillStyle"
          />
          <span v-if="fromPct != null" :class="styles.from" :style="{ width: `${fromPct}%` }" />
          <span
            v-if="hasPending && pendingPct !== pct"
            :class="styles.pending"
            :data-leaving="pendingPct < pct || undefined"
            :style="{ insetInlineStart: `${fillPct}%`, width: `${Math.abs(pct - pendingPct)}%` }"
          />
        </template>
      </template>
      <span
        v-if="ghostEnds"
        :class="styles.ghost"
        :data-look="ghostStyle"
        :data-cut="ghostCut || undefined"
        :data-empty="ghostEmpty || undefined"
        :style="ghostStyleVars"
      />
      <span v-if="hasTarget" :class="styles.target" aria-hidden="true">
        <span v-if="targetLabel" :id="targetId" :class="styles.targetLabel">{{ targetLabel }}</span>
      </span>
      <span v-if="hasMark" :class="styles.mark" :style="{ insetInlineStart: `${at(mark!)}%` }" />
      <span v-if="hasMarker" :class="styles.marker" :style="{ insetInlineStart: `${at(marker!)}%` }" />
    </component>
    <component :is="as" v-if="hasEnds()" :class="styles.ends">
      <span :id="startId">{{ startLabel }}</span>
      <span :id="endId">{{ endLabel }}</span>
    </component>
  </component>
  <component :is="as"
    v-else
    v-bind="barAttrs()"
    :role="role"
    :aria-valuenow="silent ? undefined : clamped"
    :aria-valuemin="0"
    :aria-valuemax="safeMax"
    :aria-valuetext="!silent && (formatted || partsText) ? valueText : undefined"
    :aria-busy="indeterminate || undefined"
    :aria-label="ariaLabel()"
    :aria-labelledby="ariaLabelledby()"
    :aria-describedby="ariaDescribedby()"
    :data-intent="intent === 'brand' ? undefined : intent"
    :data-size="size"
    :data-track="track === 'light' ? undefined : track"
    :data-remainder="striped ? 'striped' : undefined"
    :data-over="over || undefined"
    :data-timer="timer ? timerDirection : undefined"
    :data-paused="timer && paused ? true : undefined"
    :data-highlight="picked != null ? '' : undefined"
    :class="[barClass(), attrs.class]"
    :style="[vars, attrs.style as never]"
  >
    <template v-if="segmentCount > 0">
      <template v-if="ticks">
        <span v-for="i in segmentCount" :key="i" :class="tickClass(i - 1)" />
      </template>
      <template v-else>
        <span v-for="i in segmentCount" :key="i" :class="segmentClass(i - 1)" />
      </template>
    </template>
    <template v-else>
      <span v-if="striped && pct < 100" :class="styles.stripes" aria-hidden="true" :style="stripesStyle" />
      <span
        v-if="remainderClass && !indeterminate && pct < 100"
        :class="clsx(styles.remainder, remainderClass)"
        :style="{ insetInlineStart: `${pct}%` }"
      />
      <template v-if="parts">
        <slot />
        <span
          v-for="(p, i) in parts"
          :key="i"
          :class="partClass(p)"
          :data-first="i === partShown.indexOf(true) || undefined"
          :data-last="i === partShown.lastIndexOf(true) || undefined"
          :data-fill="p.fill != null ? '' : undefined"
          :data-on="i === picked ? '' : undefined"
          :style="partStyle(p)"
        >
          <span v-if="p.fill != null" :class="styles.partFill" :style="partFillStyle(p.fill)" />
        </span>
      </template>
      <template v-else-if="banded">
        <span :class="styles.band" :style="bandStyle" />
        <slot />
      </template>
      <template v-else>
        <slot />
        <component :is="as"
          :key="fillKey"
          :class="clsx(styles.fill, indeterminate && styles.indeterminate)"
          :style="indeterminate || timer || driven ? undefined : fillStyle"
        />
        <span v-if="fromPct != null" :class="styles.from" :style="{ width: `${fromPct}%` }" />
        <span
          v-if="hasPending && pendingPct !== pct"
          :class="styles.pending"
          :data-leaving="pendingPct < pct || undefined"
          :style="{ insetInlineStart: `${fillPct}%`, width: `${Math.abs(pct - pendingPct)}%` }"
        />
      </template>
    </template>
    <span
      v-if="ghostEnds"
      :class="styles.ghost"
      :data-look="ghostStyle"
      :data-cut="ghostCut || undefined"
      :data-empty="ghostEmpty || undefined"
      :style="ghostStyleVars"
    />
    <span v-if="hasTarget" :class="styles.target" aria-hidden="true">
      <span v-if="targetLabel" :id="targetId" :class="styles.targetLabel">{{ targetLabel }}</span>
    </span>
    <span v-if="hasMark" :class="styles.mark" :style="{ insetInlineStart: `${at(mark!)}%` }" />
    <span v-if="hasMarker" :class="styles.marker" :style="{ insetInlineStart: `${at(marker!)}%` }" />
  </component>
</template>
