import { forwardRef, type HTMLAttributes, type ElementType, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Text/Text.module.css';

export type TextWeight = 'light' | 'regular' | 'medium' | 'semiBold' | 'bold' | 'inherit';
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'subtle'
  | 'faint'
  | 'inverted'
  | 'onFill'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'inherit'
  /** Content on a fill, a tint or a dark surface. */
  | 'mutedOnFill' | 'onDark' | 'brandOnSolid' | 'brandOnTint' | 'successOnTint' | 'warningOnTint' | 'errorOnTint' | 'disabled';
export type TextAlign = 'left' | 'center' | 'right';
/** Ratio line heights, `none` (1), `auto` (the browser's own `normal`), `inherit`, or a fixed line box in px. */
export type TextLeading =
  | 'tight'
  | 'snug'
  | 'normal'
  | 'relaxed'
  | 'none'
  | 'inherit'
  | 'auto'
  | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 24
  /** Unitless ratios, as blocks set them by hand. */
  | 1 | 1.05 | 1.1 | 1.2 | 1.3 | 1.35 | 1.4 | 1.45 | 1.5 | 1.55 | 1.6;
/** Letter spacing in px. */
export type TextTracking = -1.2 | -1 | -0.8 | -0.7 | -0.6 | -0.5 | -0.4 | -0.35 | -0.3 | -0.25 | -0.2 | -0.15 | -0.1 | 0 | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.7 | 0.8 | 'inherit';
export type TextVariant = 'body' | 'lead' | 'caption' | 'overline' | 'overlineUi';
/** Fixed UI sizes in px (the same at every width), or `inherit`. */
export type TextSize = 12 | 14 | 14.5 | 16 | 18 | 'inherit';
export type TextFamily = 'primary' | 'mono' | 'inherit';

export interface TextProps extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  as?: ElementType;
  /** Convenience preset — sets sensible size + weight + transform. */
  variant?: TextVariant;
  /** A fixed UI size (px). Wins over the variant's size. */
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  align?: TextAlign;
  leading?: TextLeading;
  /** Letter spacing in px (the sizes blocks set by hand). */
  tracking?: TextTracking;
  family?: TextFamily;
  /** Turn off ligatures and contextual alternates (`calt`, `liga`). */
  ligatures?: boolean;
  /** Tabular figures, for numbers that line up or change in place. */
  numeric?: boolean;
  /** One line, cut with an ellipsis. */
  truncate?: boolean;
  /** Show at most this many lines, the last one cut with an ellipsis. */
  lines?: 2 | 3 | 4;
  /** `text-wrap: pretty` for long paragraphs. */
  pretty?: boolean;
  children?: ReactNode;
}

const VARIANT_DEFAULTS: Record<TextVariant, { weight: TextWeight; leading: TextLeading; tone: TextTone }> = {
  body:     { weight: 'regular', leading: 'normal',  tone: 'primary' },
  // Lead is Body-l, whose own line height is 150%: `normal`.
  lead:     { weight: 'regular', leading: 'normal',  tone: 'secondary' },
  caption:  { weight: 'regular', leading: 'snug',    tone: 'muted' },
  overline: { weight: 'semiBold', leading: 'tight',  tone: 'muted' },
  overlineUi: { weight: 'bold', leading: 14,         tone: 'muted' },
};

/** Class key for a line height: ratio numbers are `leading-r1_45`, px and words keep their name. */
function leadingKey(leading: TextLeading): string {
  return typeof leading === 'number' && leading < 3 ? `leading-r${String(leading).replace('.', '_')}` : `leading-${leading}`;
}

/** Class keys for a Text: shared by React and Vue so both render the same classes. */
function textClasses(
  s: Record<string, string | undefined>,
  p: { [K in 'variant' | 'size' | 'weight' | 'tone' | 'leading' | 'tracking' | 'family' | 'ligatures' | 'numeric' | 'truncate' | 'lines' | 'align' | 'pretty']?: TextProps[K] | undefined },
): (string | undefined | false)[] {
  const variant = p.variant ?? 'body';
  const d = VARIANT_DEFAULTS[variant];
  return [
    s.root,
    s[`variant-${variant}`],
    p.size && s[`size-${String(p.size).replace('.', '-')}`],
    s[`weight-${p.weight ?? d.weight}`],
    s[`tone-${p.tone ?? d.tone}`],
    s[leadingKey(p.leading ?? d.leading)],
    p.tracking !== undefined && s[`tracking-${String(p.tracking).replace('-', 'n').replace('.', '_')}`],
    p.family && s[`family-${p.family}`],
    p.ligatures === false && s['ligatures-off'],
    p.numeric && s.numeric,
    p.truncate && s.truncate,
    p.lines && s.clamp,
    p.lines && s[`lines-${p.lines}`],
    p.align && s[`align-${p.align}`],
    p.pretty && s.pretty,
  ];
}

export const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      as = 'p',
      variant = 'body',
      size,
      weight,
      tone,
      align,
      leading,
      tracking,
      family,
      ligatures,
      numeric = false,
      truncate = false,
      lines,
      pretty = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const Tag = as as ElementType;
    return (
      <Tag
        ref={ref as never}
        className={clsx(
          textClasses(styles as Record<string, string | undefined>, {
            variant, size, weight, tone, leading, tracking, family, ligatures, numeric, truncate, lines, align, pretty,
          }),
          className,
        )}
        {...rest}
      >
        {children}
      </Tag>
    );
  },
);

Text.displayName = 'Text';
