<script setup lang="ts">
import { computed, getCurrentInstance, provide, ref } from 'vue';
import { chartConstants, chartFillVars, chartScale, enCommon, type ChartPaint } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import ChartLine from '../ChartLine/ChartLine.vue';
import ChartBarSegment from '../ChartBarSegment/ChartBarSegment.vue';
import ChartReference from '../ChartReference/ChartReference.vue';
import ChartFrameState from '../ChartFrame/ChartFrameState.vue';
import ChartTooltip from '../ChartTooltip/ChartTooltip.vue';
import type { ChartFrameStateName } from '../ChartFrame/ChartFrameState.vue';
import { CHART_SCALE } from '../ChartFrame/chartScale';
import SparklineString from './SparklineString.vue';
import { cssLength } from '../../internal/cssLength';
import { useAriaLabel } from '../../internal/useAriaLabel';
import styles from '@orvain/styles/components/Sparkline/Sparkline.module.css';
import type { SparklineCurve, SparklineHighlight, SparklineType } from './types';

export type { SparklineCurve, SparklineHighlight, SparklineType } from './types';

export interface SparklineProps {
  /** The values, oldest first. */
  data: number[];
  /** Line, area or bars (default `line`). */
  type?: SparklineType;
  /** Line and area: `linear` (default) or `step` (plateaus, for a count such as jobs waiting). */
  curve?: SparklineCurve;
  /**
   * The point (a dot) or bar to stress (default `last`). With bars, the
   * others are drawn lighter; `null` stresses nothing.
   */
  highlight?: SparklineHighlight;
  /** Value at the bottom (default: the smallest value; 0 for bars). */
  min?: number;
  /** Value at the top (default: the largest value). */
  max?: number;
  /** Series colour: a chart colour or a `var(--…)` paint (default `blue`). */
  color?: ChartPaint;
  /** Line and area: a dotted line at the average of the values, behind the trend. */
  average?: boolean;
  /** Width: px as a number, or a CSS length such as a layout token (default: the container's width). */
  width?: number | string;
  /** Height: px as a number, or a CSS length such as a layout token (default: the container's height, at least 24px). A CSS length is a strip: its loading, empty and error state is one line. */
  height?: number | string;
  /** `bars` only: the bars lit in the series colour; the rest stay a faint
   *  ghost (e.g. the paydays in a month). Overrides `highlight`. */
  lit?: number[];
  /** Line and area: a dotted hairline at the level of the first value (the open of a price line). Default off. */
  baseline?: boolean;
  /** `bars` with a `var(--…)` paint only: how strong the pale bars are, 0 to 1 (default: 0.35 beside a
   *  highlight, 0.08 beside `lit` bars). A chart colour (`blue`, `purple`, `green`, `grey`) uses the soft
   *  shade steps instead and ignores it. */
  ghost?: number;
  /** `bars` with a `var(--…)` paint only: the grey base under every pale bar (default true). */
  track?: boolean;
  /**
   * Reading on hover and keyboard (default false). Line and area: a Crosshair hairline, the hover Point
   * and a tooltip; bars: the bar stays, the others dim, and a tooltip. Tab to it, then the arrow keys,
   * Home and End move. Give it an `aria-label`.
   */
  interactive?: boolean;
  /** `interactive`: the tooltip title of each point ("Week 3"). */
  labels?: string[];
  /** `interactive`: the name in the tooltip row (default "Value"). */
  seriesLabel?: string;
  /** `interactive`: how a value reads in the tooltip (default: the number, localised). */
  format?: (value: number) => string;
  /** Smallest height in px (default 24). Lower it with `height` for a strip inside a line of text. */
  minHeight?: number;
  /**
   * `ready` draws the data (default). `loading` shows a DS Skeleton, `empty` a compact EmptyState and
   * `error` a compact ErrorState (with a retry button when a `retry` listener is set), in the size of the strip.
   */
  state?: ChartFrameStateName;
  /** `empty`: the heading (default "No data"). */
  emptyTitle?: string;
  /** `empty`: the line under the heading. */
  emptyText?: string;
  /** `error`: the heading (default "Couldn't load"). */
  errorTitle?: string;
  /** `error`: the line under the heading. */
  errorText?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<SparklineProps>(), {
  type: 'line',
  curve: 'linear',
  highlight: 'last',
  min: undefined,
  max: undefined,
  color: 'blue',
  average: false,
  width: undefined,
  height: undefined,
  lit: undefined,
  baseline: false,
  ghost: undefined,
  track: true,
  interactive: false,
  labels: undefined,
  seriesLabel: undefined,
  format: undefined,
  minHeight: undefined,
  state: 'ready',
  emptyTitle: undefined,
  emptyText: undefined,
  errorTitle: undefined,
  errorText: undefined,
});
const t = useMessages(enCommon);

const emit = defineEmits<{
  /** The point or bar under the pointer (or keyboard), or `null` when it leaves, so a caption can read it out. */
  (e: 'activeChange', index: number | null): void;
  /** `error`: the "Try again" button was pressed. The button shows only when a listener is set. */
  (e: 'retry'): void;
}>();
const instance = getCurrentInstance();
const tracks = computed(() => !!instance?.vnode.props?.onActiveChange);
/* The retry button shows only when the parent listens for it. */
const retryOn = computed(() => (instance?.vnode.props?.onRetry ? { retry: () => emit('retry') } : {}));
const active = ref<number | null>(null);
function point(i: number | null) {
  if (i === active.value) return;
  active.value = i;
  emit('activeChange', i);
}
const lastIndex = computed(() => props.data.reduce((last, v, i) => (Number.isFinite(v) ? i : last), -1));
const reads = computed(() => props.interactive && props.state === 'ready' && props.type !== 'string' && props.data.length > 0);
const tracking = computed(() => reads.value || (props.type === 'bars' && tracks.value));
/** The point (or bar) under the pointer; arrows, Home and End move it once focused. */
const handlers = computed(() => {
  if (!tracking.value || props.state !== 'ready' || props.type === 'string') return {};
  const n = props.data.length;
  const base: Record<string, (e: Event) => void> = {
    pointermove: (ev: Event) => {
      const e = ev as PointerEvent;
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      if (!r.width || !n) return;
      const x = (e.clientX - r.left) / r.width;
      point(Math.min(n - 1, Math.max(0, props.type === 'bars' ? Math.floor(x * n) : Math.round(x * (n - 1)))));
    },
    pointerleave: (e: Event) => {
      if (document.activeElement !== e.currentTarget) point(null);
    },
  };
  if (!reads.value) return base;
  return {
    ...base,
    keydown: (ev: Event) => {
      const e = ev as KeyboardEvent;
      const from = active.value ?? lastIndex.value;
      const to = e.key === 'ArrowRight' ? from + 1 : e.key === 'ArrowLeft' ? from - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
      if (to === null) return;
      e.preventDefault();
      point(Math.min(n - 1, Math.max(0, to)));
    },
    focus: () => point(active.value ?? lastIndex.value),
    blur: () => point(null),
  };
});
/** Chart colours with soft shade steps (`chart.heat.<colour>.1–4`, shared with the Heatmap Table). */
const SHADED = new Set(['blue', 'purple', 'green', 'grey']);
const shaded = computed(() => typeof props.color === 'string' && SHADED.has(props.color));
const shade = (color: string, step: 1 | 2 | 3) => `var(--orvain-chart-heat-${color}-${step})` as ChartPaint;
const isLoss = (v: number) => split.value && v < 0;
const strong = (i: number) => (props.lit ? props.lit.includes(i) : mark.value < 0 || i === mark.value);
/* A chart colour: soft shade steps (strong = step 3, the rest step 1; no highlight = step 2). A loss: the
   grey steps, never red. A var(--…) paint: the paint, the pale bars at the ghost opacity. */
const barFill = (v: number, i: number): ChartPaint =>
  isLoss(v)
    ? shade('grey', strong(i) ? 2 : 1)
    : shaded.value
      ? shade(props.color as string, props.lit || mark.value >= 0 ? (strong(i) ? 3 : 1) : 2)
      : props.color;
const barTheme = (v: number, i: number) =>
  isLoss(v) || shaded.value || strong(i) ? 'solid' : props.lit ? 'ghost-8' : 'ghost-40';

/* The reading: tooltip B (header band with the point's label and its change, one key row). */
const at = computed(() => (active.value !== null && Number.isFinite(props.data[active.value]) ? active.value : null));
const xPct = (i: number) => (props.data.length > 1 ? (i / (props.data.length - 1)) * 100 : 50);
const tip = computed(() => {
  const i = at.value;
  if (!reads.value || i === null) return null;
  const v = props.data[i]!;
  const prev = i > 0 ? props.data[i - 1] : undefined;
  const change = !split.value && prev !== undefined && Number.isFinite(prev) && prev !== 0 ? Math.round((v / prev - 1) * 100) : null;
  const bar = props.type === 'bars';
  return {
    style: {
      insetInlineStart: bar ? `${((i + 0.5) / props.data.length) * 100}%` : `${xPct(i)}%`,
      insetBlockStart: bar ? '0%' : `${(1 - ratio(v)) * 100}%`,
    },
    title: props.labels?.[i],
    badge: change !== null ? { label: `${change >= 0 ? '+' : '−'}${Math.abs(change)}%`, intent: change >= 0 ? ('success' as const) : ('warning' as const) } : undefined,
    items: [{ label: props.seriesLabel ?? t('common.value'), value: props.format ? props.format(v) : v.toLocaleString(), color: isLoss(v) ? ('grey' as ChartPaint) : props.color }],
  };
});
const areaStyle = { '--chart-color-soft': 'var(--chart-color)' };

const { ariaLabel, restAttrs } = useAriaLabel();

const bars = computed(() => props.type === 'bars');
// Win and loss: bars with a negative value stand on a hairline axis, wins above, losses below in soft grey.
const split = computed(() => bars.value && props.data.some((v) => Number.isFinite(v) && v < 0));
const reach = computed(() => Math.max(1e-9, ...props.data.filter((v) => Number.isFinite(v)).map((v) => Math.abs(v))));
const barHeight = (v: number) =>
  split.value ? `calc(${(Number.isFinite(v) ? Math.abs(v) : 0) / reach.value} * (50% - var(--orvain-global-spacing-0-5) * 1px))` : `${ratio(v) * 100}%`;
const range = computed(() => {
  const finite = props.data.filter((v) => Number.isFinite(v));
  const lo = split.value ? -reach.value : (props.min ?? (finite.length ? Math.min(bars.value ? 0 : Infinity, ...finite) : 0));
  let hi = split.value ? reach.value : (props.max ?? (finite.length ? Math.max(...finite) : 1));
  if (!(hi > lo)) hi = lo + 1;
  return { lo, hi };
});
const ratio = (v: number) =>
  Number.isFinite(v)
    ? Math.min(Math.max((v - range.value.lo) / (range.value.hi - range.value.lo), 0), 1)
    : 0;
const mark = computed(() => {
  if (props.highlight === 'last') return props.data.reduce((last, v, i) => (Number.isFinite(v) ? i : last), -1);
  const i = props.highlight;
  return typeof i === 'number' && Number.isFinite(props.data[i]) ? i : -1;
});
const values = computed(() => props.data.map((v) => (Number.isFinite(v) ? v : null)));
const rootStyle = computed(() => ({
  ...chartFillVars(props.color),
  ...(props.width !== undefined ? { inlineSize: cssLength(props.width) } : undefined),
  ...(props.height !== undefined ? { blockSize: cssLength(props.height) } : undefined),
  ...(props.minHeight !== undefined ? { minBlockSize: `${props.minHeight}px` } : undefined),
  ...(props.height !== undefined && props.state !== 'ready' ? { '--chart-state-h': cssLength(props.height) } : undefined),
}));
const mean = computed(() => {
  const finite = props.data.filter((v) => Number.isFinite(v));
  return finite.length > 1 ? finite.reduce((sum, v) => sum + v, 0) / finite.length : null;
});
// The line's own scale (lo to hi, points on the edges): the line, the dot and the reference lines share it.
provide(
  CHART_SCALE,
  computed(() => chartScale({ min: range.value.lo, max: range.value.hi, count: props.data.length, placement: 'edge' })),
);
const points = computed(() => (at.value !== null ? 'none' : props.highlight === 'last' ? 'last' : mark.value >= 0 ? mark.value : 'none'));
</script>

<template>
  <div
    v-bind="restAttrs()"
    :role="ariaLabel ? 'img' : undefined"
    :aria-label="ariaLabel"
    :aria-hidden="ariaLabel || state !== 'ready' ? undefined : true"
    :data-type="type"
    :data-active="at !== null ? '' : undefined"
    :class="[styles.root, reads && styles.interactive]"
    :style="rootStyle"
    :tabindex="reads ? 0 : undefined"
    v-on="handlers"
  >
 <ChartFrameState
      v-if="state !== 'ready'"
      :state="state"
      shape="thin"
      :dense="state === 'loading' || typeof height === 'string' || (height ?? 0) < chartConstants.CHART_SIZE.stateRoom"
      :empty-title="emptyTitle"
      :empty-text="emptyText"
      :error-title="errorTitle"
      :error-text="errorText"
      v-on="state === 'error' ? retryOn : {}"
    />
    <SparklineString v-else-if="type === 'string'" :start="data[0] ?? 0" :end="data[1] ?? 0" />
    <div
      v-else-if="bars"
      :class="styles.bars"
      :data-track="track && !shaded ? undefined : 'none'"
      :data-split="split ? '' : undefined"
      :style="ghost !== undefined && !shaded ? { '--sparkline-ghost': ghost } : undefined"
    >
      <ChartBarSegment
        v-for="(v, i) in data"
        :key="i"
        :class="styles.bar"
        shape="round"
        :color="barFill(v, i)"
        :data-loss="isLoss(v) ? '' : undefined"
        :theme="barTheme(v, i)"
        :data-ghost="ghost !== undefined && barTheme(v, i) !== 'solid' ? '' : undefined"
        :data-lit="lit?.includes(i) ? '' : undefined"
        :data-active="active === i ? '' : undefined"
        :style="{ blockSize: barHeight(v) }"
      />
    </div>
    <template v-else>
      <ChartReference v-if="baseline && Number.isFinite(data[0])" :class="styles.baseline" :value="data[0]!" line-style="dotted" />
      <ChartReference v-if="average && mean !== null" :class="styles.average" :value="mean" line-style="dotted" />
      <span v-if="at !== null" :class="styles.crosshair" :style="{ insetInlineStart: `${xPct(at)}%` }" />
      <ChartLine
        :class="styles.line"
        :style="areaStyle"
        :values="values"
        :curve="curve"
        :area="type === 'area'"
        texture="solid"
        :area-opacity="chartConstants.OPACITY.area"
        :color="color"
        :points="points"
        point-style="solid"
      />
      <ChartLine v-if="at !== null" :class="styles.hover" :values="values" :line="false" :color="color" :points="at" point-style="solid" />
    </template>
    <span v-if="tip" :class="styles.anchor" :style="tip.style">
      <ChartTooltip floating :title="tip.title" :badge="tip.badge" :items="tip.items" />
    </span>
  </div>
</template>
