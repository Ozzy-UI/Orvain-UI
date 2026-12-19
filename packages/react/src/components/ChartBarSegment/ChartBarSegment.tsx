import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, chartFillVars, type ChartPaint, type ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';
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

export interface ChartBarSegmentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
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

const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: texture.hatch,
  stripes: texture.stripes,
  dots: texture.dots,
  gradient: texture.gradient,
};

export const ChartBarSegment = forwardRef<HTMLDivElement, ChartBarSegmentProps>(
  (
    {
      color = 'neutral',
      theme = 'solid',
      pattern = false,
      texture: textureProp,
      shape = 'square',
      accent = 'none',
      accentColor = 'blue',
      label,
      state = 'default',
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const paint = state === 'over' ? 'orange' : color;
    const vars = {
      ...chartFillVars(paint),
      '--chart-accent': chartColorVar(accentColor, 'accent'),
    } as CSSProperties;
    const kind = textureProp ?? (pattern ? 'hatch' : 'solid');
    // an explicit `texture="hatch"` draws its lines over the colour too (a solid colour would hide the base's hatch); `pattern` keeps the Stylish hatched base only
    const onColor = kind !== 'solid' && (kind !== 'hatch' || textureProp === 'hatch');
    const projected = state === 'projected';
    return (
      <div
        ref={ref}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={clsx(
          styles.root,
          THEME_CLASS[theme],
          shape === 'round' && styles.round,
          STATE_CLASS[state],
          accent === 'top' && styles.accentTop,
          accent === 'bottom' && styles.accentBottom,
          className,
        )}
        data-state={state === 'default' ? undefined : state}
        style={{ ...vars, ...style }}
        {...rest}
      >
        <span className={clsx(styles.base, TEXTURE_CLASS[kind === 'hatch' ? 'hatch' : 'solid'])} />
        {paint !== 'neutral' || onColor || projected ? (
          <span className={clsx(styles.color, projected ? TEXTURE_CLASS.hatch : onColor && TEXTURE_CLASS[kind])} />
        ) : null}
      </div>
    );
  },
);

ChartBarSegment.displayName = 'ChartBarSegment';
