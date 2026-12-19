<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { chartScale, type ChartPaint, type ChartTexture } from '@orvain/utils';
import AverageLine from '../AverageLine/AverageLine.vue';
import ChartReferenceBand from './ChartReferenceBand.vue';
import ChartReferenceBandTag from './ChartReferenceBandTag.vue';
import type {
  AverageLineColor,
  AverageLineLineStyle,
  AverageLineTagPlacement,
} from '../AverageLine/AverageLine.vue';
import { useChartScale } from '../ChartFrame/chartScale';
import { useAriaLabel } from '../../internal/useAriaLabel';
import styles from '@orvain/styles/components/ChartReference/ChartReference.module.css';

/** A single `line` at `value`, or a `band` from `from` to `to`. */
export type ChartReferenceKind = 'line' | 'band';

/**
 * Which axis the position is on: `value` (a target, an average, a normal
 * range) or `category` (a category index: today, a forecast zone).
 */
export type ChartReferenceAxis = 'value' | 'category';

export interface ChartReferenceProps {
  /** Line position: a value, or a category index on the `category` axis. */
  value?: number;
  /** Band start (value or category index). */
  from?: number;
  /** Band end (value or category index). */
  to?: number;
  /** Axis of the position (default `value`). */
  axis?: ChartReferenceAxis;
  /** `line` or `band` (default `band` when `from` / `to` are set, else `line`). */
  kind?: ChartReferenceKind;
  /** Tag text of a line, or the band's corner label. A line without it is a bare rule. */
  label?: string;
  /** Line style (default `dashed`). */
  lineStyle?: AverageLineLineStyle;
  /** Horizontal line: tag at the `start` or above the `end` (default `start`). */
  tagPlacement?: AverageLineTagPlacement;
  /** Band fill over its tint (default `solid`). */
  texture?: ChartTexture;
  /** Colour: the reference `grey` / `brand`, or any chart colour or `var(--…)` paint (default `grey`). */
  color?: AverageLineColor | ChartPaint;
}

const props = withDefaults(defineProps<ChartReferenceProps>(), {
  value: undefined,
  from: undefined,
  to: undefined,
  axis: 'value',
  kind: undefined,
  label: undefined,
  lineStyle: 'dashed',
  tagPlacement: 'start',
  texture: 'solid',
  color: 'grey',
});

const frame = useChartScale();
const { ariaLabel } = useAriaLabel();
const scale = computed(() => frame?.value ?? chartScale());
const type = computed<ChartReferenceKind>(
  () => props.kind ?? (props.from !== undefined || props.to !== undefined ? 'band' : 'line'),
);
const onValue = computed(() => props.axis === 'value');
const valueAxisVertical = computed(() => scale.value.orientation === 'vertical');
// A value line in a vertical frame, or a category line in a horizontal one, runs across.
const across = computed(() => onValue.value === valueAxisVertical.value);

const band = computed(() => {
  const s = scale.value;
  const lo = props.from ?? (onValue.value ? s.min : 0);
  const hi = props.to ?? (onValue.value ? s.max : Math.max(0, s.count - 1));
  const [start, end] = onValue.value
    ? [s.toRatio(Math.min(lo, hi)), s.toRatio(Math.max(lo, hi))]
    : s.categorySpan(lo, hi);
  // In a horizontal frame the value axis runs along x: the band spans columns.
  return { from: start, to: end, columns: onValue.value !== valueAxisVertical.value };
});

const lineAt = computed(() =>
  onValue.value
    ? scale.value.toRatio(props.value ?? scale.value.min)
    : scale.value.categoryRatio(props.value ?? 0),
);
const lineClass = computed(() =>
  clsx(
    styles.root,
    styles.line,
    across.value ? (onValue.value ? styles.across : styles.acrossFromTop) : styles.down,
  ),
);
</script>

<template>
  <ChartReferenceBand
    v-if="type === 'band'"
    :role="ariaLabel ? 'img' : undefined"
    :aria-hidden="ariaLabel ? undefined : 'true'"
    :from="band.from"
    :to="band.to"
    :columns="band.columns"
    :texture="texture"
    :color="color === 'brand' ? 'blue' : color"
  >
    <ChartReferenceBandTag v-if="label" :label="label" :color="color === 'brand' ? 'blue' : color" />
  </ChartReferenceBand>
  <div
    v-else
    :role="ariaLabel ? 'img' : undefined"
    :aria-hidden="ariaLabel ? undefined : 'true'"
    :class="lineClass"
    :style="{ '--ref-at': String(lineAt) }"
  >
    <AverageLine
      :label="label ?? ''"
      :tag="Boolean(label)"
      :color="color"
      :line-style="lineStyle"
      :orientation="across ? 'horizontal' : 'vertical'"
      :tag-placement="tagPlacement"
    />
  </div>
</template>
