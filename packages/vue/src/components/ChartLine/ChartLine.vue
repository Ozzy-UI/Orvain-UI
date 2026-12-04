<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import {
  areaPath,
  chartFillVars,
  chartScale,
  linearLinePath,
  plateauLinePath,
  smoothLinePath,
  type ChartPaint,
  type ChartPoint,
  type ChartTexture,
} from '@orvain/utils';
import { useChartScale } from '../ChartFrame/chartScale';
import { useAriaLabel } from '../../internal/useAriaLabel';
import ChartTextureDefs from '../../internal/ChartTextureDefs.vue';
import textureStyles from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartLine/ChartLine.module.css';

/** How points are joined: Figma's smooth curve (Area Chart v1/v3), straight segments, or plateaus (v2). */
export type ChartLineCurve = 'smooth' | 'linear' | 'step';
/** `dashed` = the Area Chart v1 line (1.5px, 4.8 / 2.9 dashes). */
export type ChartLineStyle = 'solid' | 'dashed';
/** Point nodes: none, on every point, or on the last one. */
export type ChartLinePoints = 'none' | 'all' | 'last';
/**
 * Where the area gradient starts: the series `soft` tint (Area Chart v1/v3)
 * or its `accent` shade (v2), each fading to the surface; or `color`, the
 * series colour fading out at the gradient token opacities (`chart.gradient.*`).
 */
export type ChartLineGradientFrom = 'soft' | 'accent' | 'color';

export interface ChartLineProps {
  /** One value per category; `null` leaves a point out. */
  values: (number | null)[];
  /** Series colour or `var(--…)` paint (default `blue`). */
  color?: ChartPaint;
  /** How points are joined (default `smooth`). */
  curve?: ChartLineCurve;
  /** Draw the line (default true). */
  line?: boolean;
  /** Line style (default `solid`). */
  lineStyle?: ChartLineStyle;
  /** Index from which the line is dashed (a forecast); the part before keeps `lineStyle`. */
  dashFrom?: number;
  /** Fill the area under the line (default false). */
  area?: boolean;
  /** Area fill (default `gradient`). */
  texture?: ChartTexture;
  /** Start colour of a `gradient` area (default `soft`). */
  gradientFrom?: ChartLineGradientFrom;
  /** Opacity of the area (default 1). */
  areaOpacity?: number;
  /** Point nodes (default `none`). */
  points?: ChartLinePoints;
  /** Figma v3's soft glow under the line (three drop shadows at 40%, default false). */
  glow?: boolean;
  /** Outside a ChartFrame: the value at the bottom of the plot (default 0). */
  min?: number;
  /** Outside a ChartFrame: the value at the top (default the largest value). */
  max?: number;
}

const props = withDefaults(defineProps<ChartLineProps>(), {
  color: 'blue',
  curve: 'smooth',
  line: true,
  lineStyle: 'solid',
  dashFrom: undefined,
  area: false,
  texture: 'gradient',
  gradientFrom: 'soft',
  areaOpacity: 1,
  points: 'none',
  glow: false,
  min: undefined,
  max: undefined,
});

const VB = 1000;
/** Figma v3 line glow: [offset y, blur std-deviation] in px (CSS box of the overlay). */
const GLOW_SHADOWS: [number, number][] = [
  [3, 1.5],
  [6, 4.5],
  [9, 9],
];
/* Hatch, stripes and dots are the shared CSS textures, clipped to the area:
   an SVG pattern would stretch with the plot. */
const CSS_TEXTURE: Partial<Record<ChartTexture, string | undefined>> = {
  hatch: textureStyles.hatch,
  stripes: textureStyles.stripes,
  dots: textureStyles.dots,
};

const uid = useId().replace(/:/g, '');
const frame = useChartScale();
const { ariaLabel } = useAriaLabel();

const geometry = computed(() => {
  const finite = props.values.filter((v): v is number => v !== null && Number.isFinite(v));
  const scale =
    frame?.value ??
    chartScale({
      min: props.min ?? 0,
      max: props.max ?? Math.max(0, ...finite),
      count: props.values.length,
      placement: 'edge',
    });
  const count = Math.max(scale.count, props.values.length, 1);
  const edge = scale.placement === 'edge';
  const step = edge ? (count > 1 ? VB / (count - 1) : 0) : VB / count;
  const xOf = (i: number) => (edge ? i * step : (i + 0.5) * step);
  const pts = props.values.map((v, i) =>
    v === null || !Number.isFinite(v) ? null : { x: xOf(i), y: VB - scale.toRatio(v) * VB },
  );
  const pathOf = (list: ChartPoint[]) =>
    props.curve === 'step'
      ? plateauLinePath(list, step * 0.5)
      : props.curve === 'linear'
        ? linearLinePath(list)
        : smoothLinePath(list);
  const only = (list: (ChartPoint | null)[]) => list.filter((p): p is ChartPoint => p !== null);
  const run = only(pts);
  const full = pathOf(run);
  // A forecast: the points up to `dashFrom` keep the line style, the rest are dashed.
  const split = props.dashFrom !== undefined && props.dashFrom > 0;
  const head = split ? pathOf(only(pts.slice(0, props.dashFrom! + 1))) : full;
  const tail = split ? pathOf(only(pts.slice(props.dashFrom))) : '';
  const lastIndex = pts.reduce((last, p, i) => (p ? i : last), -1);
  return { pts, full, head, tail, lastIndex, area: props.area ? areaPath(full, run, VB) : '' };
});

const allDashed = computed(() => props.dashFrom === 0 || props.lineStyle === 'dashed');
const fillId = `${uid}-fill`;
const clipId = `${uid}-clip`;
const cssTexture = computed(() => (geometry.value.area ? CSS_TEXTURE[props.texture] : undefined));
const gradientStops = computed(() =>
  props.gradientFrom === 'color'
    ? {}
    : {
        from: props.gradientFrom === 'accent' ? 'var(--chart-color-subtle)' : 'var(--chart-color-soft)',
        to: 'var(--orvain-color-surface-light)',
      },
);
const hasLines = computed(() => props.line && Boolean(geometry.value.head || geometry.value.tail));
const pct = (n: number) => `${(n / VB) * 100}%`;
</script>

<template>
  <div
    :role="ariaLabel ? 'img' : undefined"
    :aria-hidden="ariaLabel ? undefined : 'true'"
    :class="styles.root"
    :style="chartFillVars(color)"
  >
    <div
      v-if="cssTexture"
      :class="clsx(styles.areaFill, cssTexture)"
      :style="{ clipPath: `url(#${clipId})`, opacity: areaOpacity }"
    />
    <svg
      v-if="geometry.area || (hasLines && !glow)"
      :class="styles.svg"
      :viewBox="`0 0 ${VB} ${VB}`"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <g>
        <template v-if="geometry.area">
          <defs>
            <ChartTextureDefs v-if="texture === 'gradient'" :id="fillId" texture="gradient" v-bind="gradientStops" />
            <clipPath v-if="cssTexture" :id="clipId" clipPathUnits="objectBoundingBox">
              <path :d="geometry.area" :transform="`scale(${1 / VB})`" />
            </clipPath>
          </defs>
          <path v-if="texture === 'gradient'" :d="geometry.area" :fill="`url(#${fillId})`" :fill-opacity="areaOpacity" />
          <path v-else-if="texture === 'solid'" :class="styles.areaSolid" :d="geometry.area" :fill-opacity="areaOpacity" />
        </template>
        <template v-if="line && !glow">
          <path v-if="geometry.head" :class="clsx(styles.line, allDashed && styles.dashed)" :d="geometry.head" />
          <path v-if="geometry.tail" :class="clsx(styles.line, styles.dashed)" :d="geometry.tail" />
        </template>
      </g>
    </svg>
    <svg
      v-if="glow && line && geometry.full"
      :class="styles.svg"
      :viewBox="`0 0 ${VB} ${VB}`"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      :style="{ filter: `url(#${uid}-glow)` }"
    >
      <defs>
        <filter
          :id="`${uid}-glow`"
          x="-5%"
          y="-20%"
          width="110%"
          height="160%"
          color-interpolation-filters="sRGB"
        >
          <template v-for="([dy, blur], k) in GLOW_SHADOWS" :key="k">
            <feGaussianBlur in="SourceAlpha" :stdDeviation="blur" :result="`b${k}`" />
            <feOffset :in="`b${k}`" :dy="dy" :result="`o${k}`" />
            <feFlood :class="styles.glowFlood" :result="`c${k}`" />
            <feComposite :in="`c${k}`" :in2="`o${k}`" operator="in" :result="`s${k}`" />
          </template>
          <feMerge>
            <feMergeNode in="s0" />
            <feMergeNode in="s1" />
            <feMergeNode in="s2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path v-if="geometry.head" :class="clsx(styles.line, allDashed && styles.dashed)" :d="geometry.head" />
      <path v-if="geometry.tail" :class="clsx(styles.line, styles.dashed)" :d="geometry.tail" />
    </svg>
    <template v-if="points !== 'none'">
      <template v-for="(p, i) in geometry.pts" :key="i">
        <span
          v-if="p && (points === 'all' || i === geometry.lastIndex)"
          :class="styles.node"
          :style="{ left: pct(p.x), top: pct(p.y) }"
        />
      </template>
    </template>
  </div>
</template>
