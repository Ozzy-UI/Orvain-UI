import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import shimmer from '@orvain/styles/internal/Shimmer.module.css';
import styles from '@orvain/styles/components/AiShimmerText/AiShimmerText.module.css';

export interface AiShimmerTextProps extends HTMLAttributes<HTMLSpanElement> {
  /** Run the shimmer. False shows the text plainly. Default true. */
  active?: boolean;
}

/**
 * AiShimmerText — text with a glint that sweeps across while the assistant
 * works. E.g. "Checking approval thresholds…". Same timing as Skeleton's shimmer;
 * under reduced motion it is plain muted text. It is not a live region: put
 * the announcement in one status (AiThinking does).
 */
export const AiShimmerText = forwardRef<HTMLSpanElement, AiShimmerTextProps>(
  ({ active = true, className, children, ...rest }, ref) => (
    <span
      ref={ref}
      className={clsx(styles.root, active && shimmer.text, className)}
      data-active={active || undefined}
      {...rest}
    >
      {children}
    </span>
  ),
);
AiShimmerText.displayName = 'AiShimmerText';
