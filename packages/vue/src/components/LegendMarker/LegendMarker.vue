<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { isChartVarPaint, type ChartFill, type ChartPaint, type ChartTexture, type ChartTheme } from '@orvain/utils';
import tex from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/LegendMarker/LegendMarker.module.css';

/**
 * Which Figma legend key to draw:
 * - `dot`: Chart Legend Dots v1 [1.0] (7431:59469), a ringed 12px disc.
 * - `swatch`: Chart Legend Dots v2 [1.0] (7446:100142), a square / round tile with theme + hatch.
 * - `bar`: Chart Legend Border [1.0] (7432:59978), a 4px vertical bar.
 * - `flat-dot`: the flat key most blocks draw: a plain disc, no ring, no shadow (8px).
 * - `flat-square`: the same as a square with a 3px radius (8px).
 * - `flat-box` / `flat-soft`: a 12 by 8 bar, solid or at 40%.
 * - `flat-line` / `flat-dash`: a 12px line, solid or dashed; `flat-target`: a 2 by 12 upright line.
 * - `flat-tick`, `flat-hatch`, `flat-dots`, `flat-ring`: the chart textures as a 12 by 10 key
 *   (upright ticks, diagonal lines on a wash, a dot grid, an open ring).
 * - `scale`: a key to read a range off, not one series: `scaleKind="size"` is open circles
 *   growing with their `steps` (a bubble chart's sizes), `scaleKind="ramp"` is filled
 *   discs fading from empty to the full colour (a heat or calendar ramp), `scaleKind="width"`
 *   is short round lines growing thicker with their `steps` (a flow map's lane widths). Each
 *   step can carry a `label` under it.
 *
 * The flat keys ignore `size`, `theme`, `rounded` and `texture`; they paint `color`
 * and read two custom properties a caller can set on the marker or any ancestor:
 * `--legend-marker-size` (default 8px) and `--legend-marker-radius` (`flat-square`
 * only, default 3px).
 */
export type LegendMarkerType =
  | 'dot'
  | 'swatch'
  | 'bar'
  | 'flat-dot'
  | 'flat-square'
  | 'flat-box'
  | 'flat-soft'
  | 'flat-line'
  | 'flat-target'
  | 'flat-tick'
  | 'flat-hatch'
  | 'flat-dots'
  | 'flat-ring'
  | 'flat-dash'
  | 'scale';

/** Look of a `scale` key: `size` (open circles that grow), `ramp` (filled discs, empty to full colour) or `width` (lines that thicken). */
export type LegendMarkerScaleKind = 'size' | 'ramp' | 'width';

/** One step of a `scale` key. */
export interface LegendMarkerScaleStep {
  /** Where the step sits, 0 to 1: the circle's size, or how much of the colour the disc takes. */
  level: number;
  /** Text under the step ("$5M", "Less"). */
  label?: string | undefined;
  /** `size` scale: `hatch` draws the circle hatched (the negative side of a diverging scale); `solid` (default) fills it. */
  texture?: 'solid' | 'hatch' | undefined;
  /** `ramp` scale: the step's own paint (a token `var(...)`), drawn solid in place of the mix of `level` (a stepped heat scale). */
  paint?: string | undefined;
}

/** Figma "Size": `md` Medium (20), `sm` Small (16), `xs` Extra-Small (12, swatch only). */
export type LegendMarkerSize = 'md' | 'sm' | 'xs';

/** Figma "Theme" plus `ghost40`, the website single-hue heat-key step (matches ChartBarSegment `ghost-40`). */
export type LegendMarkerTheme = ChartTheme | 'ghost40';

export interface LegendMarkerProps {
  /** Legend key style (default `dot`). */
  type?: LegendMarkerType;
  /** Series colour, Chart-page shade or `var(--…)` paint (default `grey`, the Figma default of the dot and bar sets). */
  color?: ChartPaint;
  /** Frame size for `dot` / `swatch` (default `md`). The bar and the flat keys ignore it. */
  size?: LegendMarkerSize;
  /** `swatch` only: Figma "Theme" (default `solid`). */
  theme?: LegendMarkerTheme;
  /** `swatch` only: Figma "Rounded" (default `false`, a 4px-radius square). */
  rounded?: boolean;
  /** `swatch` only: Figma "Fancy Grids" hatch (default `true`). Same as `texture="hatch"`. */
  pattern?: boolean;
  /** `swatch` only: texture over the colour (default `hatch` with `pattern`, else `solid`). */
  texture?: ChartTexture;
  /** `scale` only: `size` circles (default) or a colour `ramp`. */
  scaleKind?: LegendMarkerScaleKind;
  /** `scale` only: the steps, left to right (default 3 sizes, or a 5-step ramp). */
  steps?: LegendMarkerScaleStep[];
  /** Accessible name. Without it the marker is decorative (`aria-hidden`). */
  label?: string;
}

const props = withDefaults(defineProps<LegendMarkerProps>(), {
  type: 'dot',
  color: 'grey',
  size: 'md',
  theme: 'solid',
  rounded: false,
  pattern: true,
  texture: undefined,
  scaleKind: 'size',
  steps: undefined,
  label: undefined,
});

const TYPE_CLASS: Record<LegendMarkerType, string> = {
  dot: styles.typeDot!,
  swatch: styles.typeSwatch!,
  bar: styles.typeBar!,
  'flat-dot': styles.typeFlatDot!,
  'flat-square': styles.typeFlatSquare!,
  'flat-box': styles.typeFlatBox!,
  'flat-soft': styles.typeFlatSoft!,
  'flat-line': styles.typeFlatLine!,
  'flat-target': styles.typeFlatTarget!,
  'flat-tick': styles.typeFlatTick!,
  'flat-hatch': styles.typeFlatHatch!,
  'flat-dots': styles.typeFlatDots!,
  'flat-ring': styles.typeFlatRing!,
  'flat-dash': styles.typeFlatDash!,
  scale: styles.typeScale!,
};

const SIZE_CLASS: Record<LegendMarkerSize, string> = {
  md: styles.sizeMd!,
  sm: styles.sizeSm!,
  xs: styles.sizeXs!,
};

const THEME_CLASS: Record<LegendMarkerTheme, string | undefined> = {
  solid: undefined,
  ghost40: styles.themeGhost40,
  ghost20: styles.themeGhost20,
  ghost8: styles.themeGhost8,
};

const COLOR_CLASS: Record<ChartFill, string> = {
  neutral: styles.colorNeutral!,
  grey: styles.colorGrey!,
  blue: styles.colorBlue!,
  purple: styles.colorPurple!,
  yellow: styles.colorYellow!,
  orange: styles.colorOrange!,
  green: styles.colorGreen!,
  red: styles.colorRed!,
  'blue-light': styles.colorBlueLight!,
  'blue-lighter': styles.colorBlueLighter!,
  'blue-dark': styles.colorBlueDark!,
  'yellow-light': styles.colorYellowLight!,
  'orange-light': styles.colorOrangeLight!,
  'green-dark': styles.colorGreenDark!,
  'green-darker': styles.colorGreenDarker!,
};

const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: tex.hatch,
  stripes: tex.stripes,
  dots: tex.dots,
  gradient: tex.gradient,
};

/** The steps of a `scale` key without `steps`. */
const DEFAULT_STEPS: Record<LegendMarkerScaleKind, LegendMarkerScaleStep[]> = {
  size: [{ level: 0.25 }, { level: 0.5 }, { level: 1 }],
  ramp: [{ level: 0 }, { level: 0.25 }, { level: 0.5 }, { level: 0.75 }, { level: 1 }],
  width: [{ level: 0.25 }, { level: 0.6 }, { level: 1 }],
};
const scaleSteps = computed(() =>
  (props.steps ?? DEFAULT_STEPS[props.scaleKind]).map((step) => ({ ...step, level: Math.min(Math.max(step.level, 0), 1) })),
);

const named = computed(() => Boolean(props.label));
/* A `var(--…)` paint has no colour class: all three marker roles take it. */
const vars = computed(() =>
  isChartVarPaint(props.color)
    ? { '--marker-fill': props.color, '--marker-dot': props.color, '--marker-line': props.color }
    : undefined,
);
const rootClass = computed(() => {
  const isSwatch = props.type === 'swatch';
  const kind = props.texture ?? (props.pattern ? 'hatch' : 'solid');
  return clsx(
    styles.root,
    TYPE_CLASS[props.type],
    props.type !== 'bar' && props.type !== 'scale' && !props.type.startsWith('flat') && SIZE_CLASS[props.size],
    props.type === 'scale' && (props.scaleKind === 'ramp' ? styles.scaleRamp : props.scaleKind === 'width' ? styles.scaleWidth : styles.scaleSize),
    isChartVarPaint(props.color) ? undefined : COLOR_CLASS[props.color as ChartFill],
    isSwatch && THEME_CLASS[props.theme],
    isSwatch && props.rounded && styles.rounded,
    isSwatch && kind === 'hatch' && styles.pattern,
    isSwatch && TEXTURE_CLASS[kind],
  );
});
</script>

<template>
  <span
    :class="rootClass"
    :style="vars"
    :role="named ? 'img' : undefined"
    :aria-label="named ? label : undefined"
    :aria-hidden="named ? undefined : 'true'"
  >
    <template v-if="type === 'scale'">
      <span v-for="(step, i) in scaleSteps" :key="i" :class="styles.scaleStep">
        <span :class="clsx(styles.scaleDot, step.texture === 'hatch' && styles.scaleHatch, step.texture === 'solid' && styles.scaleSolid)" :style="step.paint ? { '--marker-step': '1', '--marker-dot': step.paint } : { '--marker-step': String(step.level) }" />
        <span v-if="scaleSteps.some((x) => x.label)" :class="styles.scaleLabel">{{ step.label }}</span>
      </span>
    </template>
  </span>
</template>
