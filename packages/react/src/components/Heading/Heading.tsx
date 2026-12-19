import { forwardRef, type HTMLAttributes, type ElementType, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Heading/Heading.module.css';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** Font weight; `light` for big display titles. */
export type HeadingWeight = 'light' | 'regular' | 'medium' | 'semiBold' | 'bold';
export type HeadingTone = 'primary' | 'secondary' | 'muted' | 'inverted' | 'onFill' | 'brand' | 'inherit';
export type HeadingAlign = 'left' | 'center' | 'right';
/** `display`: the marketing hero title, above H1 (48 / 64 / 80). `h1`–`h6`: the responsive type scale. Numbers: fixed card, panel and dialog title sizes (px). */
export type HeadingSize = 'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 14 | 16 | 18 | 20 | 24;
/** Line height: `tight` (default), `none`, `snug`, `normal`, or a fixed line box in px. */
export type HeadingLeading = 'tight' | 'none' | 'snug' | 'normal' | 18 | 20 | 22 | 24 | 28;

export interface HeadingProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'color'> {
  /** Semantic heading level (h1–h6). Defaults to 2. */
  level?: HeadingLevel;
  /** Override the rendered tag. Defaults to `h{level}`. */
  as?: ElementType;
  /** Size, independent of the level. Defaults to the level's type-scale step (`h{level}`). */
  size?: HeadingSize;
  weight?: HeadingWeight;
  tone?: HeadingTone;
  align?: HeadingAlign;
  leading?: HeadingLeading;
  /** Drop the default -0.01em tracking. */
  tracking?: 'default' | 'none';
  /** Big marketing titles: tighter lines and letters. */
  display?: boolean;
  /** One line, cut with an ellipsis. */
  truncate?: boolean;
  /** Show at most this many lines, the last one cut with an ellipsis. */
  lines?: 2 | 3;
  /** Adds `text-wrap: balance` for marketing headlines. */
  balance?: boolean;
  children?: ReactNode;
}

const s = styles as Record<string, string | undefined>;

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      level = 2,
      as,
      size,
      weight = 'bold',
      tone = 'primary',
      align,
      leading,
      tracking,
      display = false,
      truncate = false,
      lines,
      balance = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const Tag = (as ?? (`h${level}` as ElementType));
    return (
      <Tag
        ref={ref}
        className={clsx(
          s.root,
          s[`size-${size ?? `h${level}`}`],
          s[`weight-${weight}`],
          s[`tone-${tone}`],
          leading && leading !== 'tight' && s[`leading-${leading}`],
          tracking === 'none' && s['tracking-none'],
          display && s.display,
          truncate && s.truncate,
          lines && s.clamp,
          lines && s[`lines-${lines}`],
          align && s[`align-${align}`],
          balance && s.balance,
          className,
        )}
        {...rest}
      >
        {children}
      </Tag>
    );
  },
);

Heading.displayName = 'Heading';
