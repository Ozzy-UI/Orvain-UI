import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/InlineCode/InlineCode.module.css';

/** Chip size: `sm` 12px, `md` 14px. Unset, the chip follows the sentence at 0.875em. */
export type InlineCodeSize =
  | 'sm'
  | 'md';

/** Chip tone: `neutral` (default), `success` or `error` (clear surface with on-tint ink). */
export type InlineCodeTone = 'neutral' | 'success' | 'error';

export interface InlineCodeProps extends HTMLAttributes<HTMLElement> {
  /** Chip size, see {@link InlineCodeSize}. Unset (default): follows the sentence at 0.875em. */
  size?: InlineCodeSize;
  /** Chip tone, see {@link InlineCodeTone}. Default `neutral`. */
  tone?: InlineCodeTone;
  children?: ReactNode;
}

const TONE_CLASS: Record<InlineCodeTone, string | undefined> = {
  neutral: undefined,
  success: styles.toneSuccess,
  error: styles.toneError,
};

const SIZE_CLASS: Record<InlineCodeSize, string | undefined> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * InlineCode — a small code chip inside a sentence (a command, a branch, a
 * file name): monospace on a grey wash. Renders `<code>`. Colours, size,
 * weight, padding and corners can be set through the `--inline-code-*`
 * variables on `className`.
 */
export const InlineCode = forwardRef<HTMLElement, InlineCodeProps>(({ size, tone = 'neutral', className, children, ...rest }, ref) => (
  <code ref={ref} className={clsx(styles.root, size && SIZE_CLASS[size], TONE_CLASS[tone], className)} {...rest}>
    {children}
  </code>
));

InlineCode.displayName = 'InlineCode';
