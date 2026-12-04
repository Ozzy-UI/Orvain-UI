import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TypingCaret/TypingCaret.module.css';

export interface TypingCaretProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The bar stays lit and does not blink (a paused stream). Default false. */
  still?: boolean | undefined;
}

/**
 * TypingCaret: the blinking bar after text that is still being written. It takes the ink
 * and the size of the text it follows, and is hidden from screen readers.
 */
export const TypingCaret = forwardRef<HTMLSpanElement, TypingCaretProps>(function TypingCaret(
  { still = false, className, ...rest },
  ref,
) {
  return <span aria-hidden="true" {...rest} ref={ref} className={clsx(styles.root, still && styles.still, className)} />;
});
