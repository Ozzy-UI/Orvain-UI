import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { metricChange } from '@orvain/utils';
import { Badge, type BadgeIntent } from '../Badge';
import { TrendIcon } from '../TrendIcon';
import { VisuallyHidden } from '../VisuallyHidden';
import { narrowDashes } from './narrowDashes';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricComparisonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The change in percent (12.4, −4.8). Omit to show the text alone. */
  change?: number | undefined;
  /** Lower is better (latency, churn, cost): the colour flips, the glyph follows the number. */
  invert?: boolean;
  /** Neither good nor bad (storage, headcount): neutral colour. */
  neutral?: boolean;
  /** An absolute figure to show instead of the percent ("+$1,240"). */
  absolute?: string | undefined;
  /** No surface, for dense lists and tables: the glyph and figure in the meaning's colour. */
  bare?: boolean;
  /** What the change is measured against ("vs last month"); may hold `<b>` for a target. */
  children?: ReactNode;
}

const INTENT: Record<'success' | 'error' | 'neutral', BadgeIntent> = { success: 'success', error: 'error', neutral: 'neutral' };

/** The delta chip (a Badge with a trend glyph) and the text that names what it compares against. Direction comes from the glyph, meaning from the colour. */
export const MetricComparison = forwardRef<HTMLDivElement, MetricComparisonProps>(
  ({ change, invert, neutral, absolute, bare, className, children, ...rest }, ref) => {
    const c = change == null ? null : metricChange(change, { ...(invert != null ? { invert } : {}), ...(neutral != null ? { neutral } : {}), ...(absolute ? { absolute } : {}) });
    return (
      <div ref={ref} className={clsx(styles.comparison, className)} {...rest}>
        {c ? (
          <Badge
            pill
            size="xs"
            intent={INTENT[c.intent]}
            appearance={bare ? 'plain' : 'soft'}
            type={c.direction === 'flat' ? 'label' : 'leftIcon'}
            leadingIcon={c.direction === 'flat' ? undefined : <TrendIcon direction={c.direction} className={styles.deltaGlyph} />}
            className={clsx(styles.delta, bare && styles.deltaBare)}
          >
            <VisuallyHidden>{c.spoken} </VisuallyHidden>
            <span aria-hidden="true">{c.text}</span>
          </Badge>
        ) : null}
        {children ? <span className={styles.text}>{narrowDashes(children)}</span> : null}
      </div>
    );
  },
);
MetricComparison.displayName = 'MetricComparison';
