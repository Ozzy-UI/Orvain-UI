<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { chartColorVar, chartFillVars, type ChartPaint, type ChartTexture } from '@orvain/utils';
import tex from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartBarSegment/ChartBarSegment.module.css';

/** Figma "🎨 Theme": Solid, Ghost 20%, Ghost 8%. */
/** `ghost-40`: a website-match single-hue heatmap step (orvain.dev Hour heatmap). */
export type ChartBarSegmentTheme = 'solid' | 'ghost-40' | 'ghost-20' | 'ghost-8';
/** Figma "↕️ Border" (`none` = the "No Border" states). */
export type ChartBarSegmentAccent = 'none' | 'top' | 'bottom';
/** Corners: `square` keeps the Figma 12px radius, `round` makes a pill or, on a square block, a dot. */
export type ChartBarSegmentShape = 'square' | 'round';

/**
 * The shared chart state vocabulary (ChartBar, ChartBarSegment and the other marks):
 * `default`, `hover` (soft lift), `focus` (focus ring), `selected` (ink ring), `dimmed` (ghost opacity),
 * `projected` (outlined and hatched: not yet true) and `over` (warm tone: past a limit).
 */
export type ChartBarSegmentState = 'default' | 'hover' | 'focus' | 'selected' | 'dimmed' | 'projected' | 'over';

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
  /** State of the segment (default `default`): see `ChartBarSegmentState`. `over` draws it in the warm tone, `projected` outlined and hatched. */
  state?: ChartBarSegmentState;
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
  state: 'default',
});

const THEME_CLASS: Record<ChartBarSegmentTheme, string | undefined> = {
  solid: undefined,
  'ghost-40': styles.ghost40,
  'ghost-20': styles.ghost20,
  'ghost-8': styles.ghost8,
};

const STATE_CLASS: Record<ChartBarSegmentState, string | undefined> = {
  default: undefined,
  hover: styles.stateHover,
  focus: styles.stateFocus,
  selected: styles.stateSelected,
  dimmed: styles.stateDimmed,
  projected: styles.stateProjected,
  over: undefined,
};

const paint = computed(() => (props.state === 'over' ? 'orange' : props.color));
const projected = computed(() => props.state === 'projected');
const vars = computed(() => ({
  ...chartFillVars(paint.value),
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
// an explicit `texture="hatch"` draws its lines over the colour too (a solid colour would hide the base's hatch); `pattern` keeps the Stylish hatched base only
const onColor = computed(() => kind.value !== 'solid' && (kind.value !== 'hatch' || props.texture === 'hatch'));
const rootClass = computed(() =>
  clsx(
    styles.root,
    THEME_CLASS[props.theme],
    props.shape === 'round' && styles.round,
    STATE_CLASS[props.state],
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
    :data-state="state === 'default' ? undefined : state"
  >
    <span :class="clsx(styles.base, TEXTURE_CLASS[kind === 'hatch' ? 'hatch' : 'solid'])" />
    <span
      v-if="paint !== 'neutral' || onColor || projected"
      :class="clsx(styles.color, projected ? TEXTURE_CLASS.hatch : onColor && TEXTURE_CLASS[kind])"
    />
  </div>
</template>
