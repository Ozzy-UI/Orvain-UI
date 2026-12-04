<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { chartFillVars, type ChartPaint } from '@orvain/utils';
import ChartLine from '../ChartLine/ChartLine.vue';
import ChartBarSegment from '../ChartBarSegment/ChartBarSegment.vue';
import SparklineString from './SparklineString.vue';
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
  /** Width in px (default: the container's width). */
  width?: number;
  /** Height in px (default: the container's height, at least 24px). */
  height?: number;
  /** `bars` only: the bars lit in the series colour; the rest stay a faint
   *  ghost (e.g. the paydays in a month). Overrides `highlight`. */
  lit?: number[];
  /** Line and area: a dotted hairline at the level of the first value (the open of a price line). Default off. */
  baseline?: boolean;
  /** `bars` only: how strong the pale bars are, 0 to 1 (default: 0.4 beside a highlight, 0.08 beside `lit` bars). */
  ghost?: number;
  /** `bars` only: the grey base under every bar (default true). `false` leaves a pale bar as the pale
   *  colour alone, for a strip on a tinted surface. */
  track?: boolean;
  /** Smallest height in px (default 24). Lower it with `height` for a strip inside a line of text. */
  minHeight?: number;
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
  minHeight: undefined,
});

const emit = defineEmits<{
  /** `bars` only: the bar under the pointer (it softens), or `null` when the
   *  pointer leaves, so a caption can read it out. */
  (e: 'activeChange', index: number | null): void;
}>();
const instance = getCurrentInstance();
const tracks = computed(() => !!instance?.vnode.props?.onActiveChange);
const active = ref<number | null>(null);
function point(i: number | null) {
  if (i === active.value) return;
  active.value = i;
  emit('activeChange', i);
}
/** One listener on the strip: the bar under the pointer. */
const barHandlers = {
  pointermove: (e: PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (!r.width || !props.data.length) return;
    point(Math.min(props.data.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * props.data.length))));
  },
  pointerleave: () => point(null),
};
const barTheme = (i: number) =>
  props.lit ? (props.lit.includes(i) ? 'solid' : 'ghost-8') : mark.value >= 0 && i !== mark.value ? 'ghost-40' : 'solid';

const { ariaLabel, restAttrs } = useAriaLabel();

const bars = computed(() => props.type === 'bars');
const range = computed(() => {
  const finite = props.data.filter((v) => Number.isFinite(v));
  const lo = props.min ?? (finite.length ? Math.min(bars.value ? 0 : Infinity, ...finite) : 0);
  let hi = props.max ?? (finite.length ? Math.max(...finite) : 1);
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
  ...(props.width !== undefined ? { inlineSize: `${props.width}px` } : undefined),
  ...(props.height !== undefined ? { blockSize: `${props.height}px` } : undefined),
  ...(props.minHeight !== undefined ? { minBlockSize: `${props.minHeight}px` } : undefined),
}));
const averageStyle = computed(() => {
  const finite = props.data.filter((v) => Number.isFinite(v));
  if (!props.average || finite.length < 2) return null;
  return { top: `${(1 - ratio(finite.reduce((sum, v) => sum + v, 0) / finite.length)) * 100}%` };
});
const dotStyle = computed(() => ({
  left: `${props.data.length > 1 ? (mark.value / (props.data.length - 1)) * 100 : 50}%`,
  top: `${(1 - ratio(props.data[mark.value]!)) * 100}%`,
}));
</script>

<template>
  <div
    v-bind="restAttrs()"
    :role="ariaLabel ? 'img' : undefined"
    :aria-label="ariaLabel"
    :aria-hidden="ariaLabel ? undefined : true"
    :data-type="type"
    :class="styles.root"
    :style="rootStyle"
  >
    <SparklineString v-if="type === 'string'" :start="data[0] ?? 0" :end="data[1] ?? 0" />
    <div
      v-else-if="bars"
      :class="styles.bars"
      :data-track="track ? undefined : 'none'"
      :style="ghost !== undefined ? { '--sparkline-ghost': ghost } : undefined"
      v-on="tracks ? barHandlers : {}"
    >
      <ChartBarSegment
        v-for="(v, i) in data"
        :key="i"
        :class="styles.bar"
        :color="color"
        :theme="barTheme(i)"
        :data-ghost="ghost !== undefined && barTheme(i) !== 'solid' ? '' : undefined"
        :data-lit="lit?.includes(i) ? '' : undefined"
        :data-active="active === i ? '' : undefined"
        :style="{ blockSize: `${ratio(v) * 100}%` }"
      />
    </div>
    <template v-else>
      <span v-if="baseline && Number.isFinite(data[0])" :class="styles.baseline" :style="{ top: `${(1 - ratio(data[0]!)) * 100}%` }" />
      <span v-if="averageStyle" :class="styles.average" :style="averageStyle" />
      <ChartLine :values="values" :curve="curve" :area="type === 'area'" :color="color" :min="range.lo" :max="range.hi" />
      <span v-if="mark >= 0" :class="styles.dot" :style="dotStyle" />
    </template>
  </div>
</template>
