import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/InlineCode/InlineCode.module.css';

/** Chip size: `xs` 12px (1px 6px padding), `sm` 12px, `md` 14px. Unset, the chip follows the sentence at 0.875em. */
export type InlineCodeSize = 'xs' | 'sm' | 'md';

export interface InlineCodeProps extends HTMLAttributes<HTMLElement> {
  /** Chip size, see {@link InlineCodeSize}. Unset (default): follows the sentence at 0.875em. */
  size?: InlineCodeSize;
  children?: ReactNode;
}

const SIZE_CLASS: Record<InlineCodeSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * InlineCode — a small code chip inside a sentence (a command, a branch, a
 * file name): monospace on a grey wash. Renders `<code>`. Colours, size,
 * weight, padding and corners can be set through the `--inline-code-*`
 * variables on `className`.
 */
export const InlineCode = forwardRef<HTMLElement, InlineCodeProps>(({ size, className, children, ...rest }, ref) => (
  <code ref={ref} className={clsx(styles.root, size && SIZE_CLASS[size], className)} {...rest}>
    {children}
  </code>
));

InlineCode.displayName = 'InlineCode';
