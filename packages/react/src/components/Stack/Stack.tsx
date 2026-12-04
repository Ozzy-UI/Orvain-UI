import { forwardRef, type HTMLAttributes, type ElementType, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Stack/Stack.module.css';

/** Gap in px: the spacing scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 64) plus the half steps blocks use (1, 2, 6, 10, 14). */
export type LayoutGap = 0 | 1 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 20 | 24 | 32 | 40 | 48 | 64;
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between';

export interface StackProps extends HTMLAttributes<HTMLElement> {
  /** Rendered tag. Defaults to 'div'. */
  as?: ElementType;
  /** Space between children (px). Defaults to 0. */
  gap?: LayoutGap;
  /** Cross-axis alignment (`align-items`). Defaults to stretch. */
  align?: StackAlign;
  /** Main-axis distribution (`justify-content`). */
  justify?: StackJustify;
  /** `inline-flex` instead of `flex`. */
  inline?: boolean;
  children?: ReactNode;
}

const s = styles as Record<string, string | undefined>;

/** Stack — children in a column with a gap from the spacing scale. */
export const Stack = forwardRef<HTMLElement, StackProps>(
  ({ as = 'div', gap = 0, align, justify, inline = false, className, children, ...rest }, ref) => {
    const Tag = as as ElementType;
    return (
      <Tag
        ref={ref as never}
        className={clsx(s.root, s[`gap-${gap}`], align && s[`align-${align}`], justify && s[`justify-${justify}`], inline && s.inline, className)}
        {...rest}
      >
        {children}
      </Tag>
    );
  },
);

Stack.displayName = 'Stack';
