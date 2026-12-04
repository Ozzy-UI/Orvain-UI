import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, chartFillVars, type ChartPaint, type ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ChartBarSegment/ChartBarSegment.module.css';

/** Figma "🎨 Theme": Solid, Ghost 20%, Ghost 8%. */
/** `ghost-64` / `ghost-40`: website-match single-hue heatmap steps (orvain.dev Hour heatmap). */
export type ChartBarSegmentTheme = 'solid' | 'ghost-64' | 'ghost-40' | 'ghost-20' | 'ghost-8';
/** Figma "↕️ Border" (`none` = the "No Border" states). */
export type ChartBarSegmentAccent = 'none' | 'top' | 'bottom';
/** Corners: `square` keeps the Figma 12px radius, `round` makes a pill or, on a square block, a dot. */
export type ChartBarSegmentShape = 'square' | 'round';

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
}

const THEME_CLASS: Record<ChartBarSegmentTheme, string | undefined> = {
  solid: undefined,
  'ghost-64': styles.ghost64,
  'ghost-40': styles.ghost40,
  'ghost-20': styles.ghost20,
  'ghost-8': styles.ghost8,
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
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const vars = {
      ...chartFillVars(color),
      '--chart-accent': chartColorVar(accentColor, 'accent'),
    } as CSSProperties;
    const kind = textureProp ?? (pattern ? 'hatch' : 'solid');
    const onColor = kind !== 'solid' && kind !== 'hatch';
    return (
      <div
        ref={ref}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={clsx(
          styles.root,
          THEME_CLASS[theme],
          kind === 'hatch' && styles.pattern,
          shape === 'round' && styles.round,
          accent === 'top' && styles.accentTop,
          accent === 'bottom' && styles.accentBottom,
          className,
        )}
        style={{ ...vars, ...style }}
        {...rest}
      >
        <span className={clsx(styles.base, TEXTURE_CLASS[kind === 'hatch' ? 'hatch' : 'solid'])} />
        {color !== 'neutral' || onColor ? (
          <span className={clsx(styles.color, onColor && TEXTURE_CLASS[kind])} />
        ) : null}
      </div>
    );
  },
);

ChartBarSegment.displayName = 'ChartBarSegment';
