import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Divider/Divider.module.css';

/** `dot`: a 3px round dot between two short facts of a meta line ("3 files · 12s"). It is a `<span>`, so it can sit in a text line. */
export type DividerOrientation = 'horizontal' | 'vertical' | 'dot';
/** `onDark`: a faint light line for a bar that is dark in both themes (between the buttons of a dark toolbar). */
export type DividerTone = 'subtle' | 'faint' | 'default' | 'strong' | 'onDark';
export type DividerInset = 4 | 8 | 12 | 16 | 20 | 24;

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Defaults to horizontal. */
  orientation?: DividerOrientation;
  /** Line colour from the border tokens. Defaults to subtle. A block's own colour goes in `--divider-color`. */
  tone?: DividerTone;
  /** Indent both ends (px). */
  inset?: DividerInset;
  /** 2px dashes instead of a solid line. */
  dashed?: boolean;
  /** Purely visual: hidden from screen readers instead of announced as a separator. Defaults to true. */
  decorative?: boolean;
}

const s = styles as Record<string, string | undefined>;

/** Divider — a plain 1px hairline, horizontal or vertical, or the small dot between two facts of a meta line. */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  ({ orientation = 'horizontal', tone = 'subtle', inset, dashed = false, decorative = true, className, ...rest }, ref) => {
    const Tag = (orientation === 'dot' ? 'span' : 'div') as 'div';
    return (
    <Tag
      ref={ref}
      role={decorative ? undefined : 'separator'}
      aria-orientation={!decorative && orientation === 'vertical' ? 'vertical' : undefined}
      aria-hidden={decorative ? true : undefined}
      className={clsx(s.root, s[orientation], s[`tone-${tone}`], inset != null && s[`inset-${inset}`], dashed && s.dashed, className)}
      {...rest}
    />
    );
  },
);

Divider.displayName = 'Divider';
