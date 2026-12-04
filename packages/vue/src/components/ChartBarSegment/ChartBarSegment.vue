<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { chartColorVar, chartFillVars, type ChartPaint, type ChartTexture } from '@orvain/utils';
import tex from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartBarSegment/ChartBarSegment.module.css';

/** Figma "🎨 Theme": Solid, Ghost 20%, Ghost 8%. */
/** `ghost-64` / `ghost-40`: website-match single-hue heatmap steps (orvain.dev Hour heatmap). */
export type ChartBarSegmentTheme = 'solid' | 'ghost-64' | 'ghost-40' | 'ghost-20' | 'ghost-8';
/** Figma "↕️ Border" (`none` = the "No Border" states). */
export type ChartBarSegmentAccent = 'none' | 'top' | 'bottom';
/** Corners: `square` keeps the Figma 12px radius, `round` makes a pill or, on a square block, a dot. */
export type ChartBarSegmentShape = 'square' | 'round';

export interface ChartBarSegmentProps {
  /** Figma "🧩 State" colour, or a `var(--…)` paint. `neutral` = the grey states (default). */
  color?: ChartPaint;
  /** Figma "🎨 Theme" (default `solid`). */
  theme?: ChartBarSegmentTheme;
  /** Hatched base, Figma "Stylish" (default false). Same as `texture="hatch"`. */
  pattern?: boolean;
  /**
   * Fill texture (default `hatch` with `pattern`, else `solid`). `hatch` lines
   * the grey base under the colour; `stripes`, `dots` and `gradient` paint the
   * colour layer.
   */
  texture?: ChartTexture;
  /** Corners (default `square`, the Figma 12px radius). */
  shape?: ChartBarSegmentShape;
  /** 4px accent edge, Figma "Border" states + "↕️ Border" (default `none`). */
  accent?: ChartBarSegmentAccent;
  /** Accent colour; its `subtle` shade is used (default `blue` → #3582FF). */
  accentColor?: ChartPaint;
  /** Accessible name. Without it the segment is decorative (`aria-hidden`). */
  label?: string;
}

const props = withDefaults(defineProps<ChartBarSegmentProps>(), {
  color: 'neutral',
  theme: 'solid',
  pattern: false,
  texture: undefined,
  shape: 'square',
  accent: 'none',
  accentColor: 'blue',
  label: undefined,
});

const THEME_CLASS: Record<ChartBarSegmentTheme, string | undefined> = {
  solid: undefined,
  'ghost-64': styles.ghost64,
  'ghost-40': styles.ghost40,
  'ghost-20': styles.ghost20,
  'ghost-8': styles.ghost8,
};

const vars = computed(() => ({
  ...chartFillVars(props.color),
  '--chart-accent': chartColorVar(props.accentColor, 'accent'),
}));
const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: tex.hatch,
  stripes: tex.stripes,
  dots: tex.dots,
  gradient: tex.gradient,
};
const kind = computed<ChartTexture>(() => props.texture ?? (props.pattern ? 'hatch' : 'solid'));
const onColor = computed(() => kind.value !== 'solid' && kind.value !== 'hatch');
const rootClass = computed(() =>
  clsx(
    styles.root,
    THEME_CLASS[props.theme],
    kind.value === 'hatch' && styles.pattern,
    props.shape === 'round' && styles.round,
    props.accent === 'top' && styles.accentTop,
    props.accent === 'bottom' && styles.accentBottom,
  ),
);
</script>

<template>
  <div
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    :class="rootClass"
    :style="vars"
  >
    <span :class="clsx(styles.base, TEXTURE_CLASS[kind === 'hatch' ? 'hatch' : 'solid'])" />
    <span v-if="color !== 'neutral' || onColor" :class="clsx(styles.color, onColor && TEXTURE_CLASS[kind])" />
  </div>
</template>
