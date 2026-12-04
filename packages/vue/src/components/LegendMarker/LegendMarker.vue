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
  | 'flat-dash';

/** Figma "Size": `md` Medium (20), `sm` Small (16), `xs` Extra-Small (12, swatch only). */
export type LegendMarkerSize = 'md' | 'sm' | 'xs';

/** Figma "Theme" plus `ghost64` / `ghost40`, the website single-hue heat-key
 *  steps (match ChartBarSegment `ghost-64` / `ghost-40`). */
export type LegendMarkerTheme = ChartTheme | 'ghost64' | 'ghost40';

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
};

const SIZE_CLASS: Record<LegendMarkerSize, string> = {
  md: styles.sizeMd!,
  sm: styles.sizeSm!,
  xs: styles.sizeXs!,
};

const THEME_CLASS: Record<LegendMarkerTheme, string | undefined> = {
  solid: undefined,
  ghost64: styles.themeGhost64,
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
    props.type !== 'bar' && !props.type.startsWith('flat') && SIZE_CLASS[props.size],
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
  />
</template>
