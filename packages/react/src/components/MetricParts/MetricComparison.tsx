import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { metricChange } from '@orvain/utils';
import { iconChartChevronDown, iconChartChevronUp } from '@orvain/icons';
import { Badge, type BadgeIntent } from '../Badge';
import { IconBase } from '../Icon/IconBase';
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
  /** No surface, for dense lists and tables. */
  bare?: boolean;
  /**
   * The chip's look: `tinted` (default), a 24px soft Badge pill with a trend glyph, or
   * `ringed`, the Change Summary pill: a 26px Badge with a coloured ring, a chevron and
   * 14px figures.
   */
  appearance?: 'tinted' | 'ringed';
  /** What the change is measured against ("vs last month"); may hold `<b>` for a target. */
  children?: ReactNode;
}

const INTENT: Record<'success' | 'error' | 'neutral', BadgeIntent> = { success: 'success', error: 'error', neutral: 'neutral' };

/** The delta chip (a Badge with a trend glyph) and the text that names what it compares against. Direction comes from the glyph, meaning from the colour. */
export const MetricComparison = forwardRef<HTMLDivElement, MetricComparisonProps>(
  ({ change, invert, neutral, absolute, bare, appearance = 'tinted', className, children, ...rest }, ref) => {
    const c = change == null ? null : metricChange(change, { ...(invert != null ? { invert } : {}), ...(neutral != null ? { neutral } : {}), ...(absolute ? { absolute } : {}) });
    const tone = c?.intent === 'success' ? styles.deltaGood : c?.intent === 'error' ? styles.deltaBad : styles.deltaFlat;
    const ringed = appearance === 'ringed';
    return (
      <div ref={ref} className={clsx(styles.comparison, className)} {...rest}>
        {c ? (
          <Badge
            pill
            size={ringed ? 'md' : 'xs'}
            intent={INTENT[c.intent]}
            appearance={bare ? 'plain' : ringed ? 'tintOutline' : 'soft'}
            type={c.direction === 'flat' ? 'label' : 'leftIcon'}
            leadingIcon={
              c.direction === 'flat' ? undefined : ringed ? (
                <IconBase icon={c.direction === 'up' ? iconChartChevronUp : iconChartChevronDown} size={16} className={styles.deltaChevron} />
              ) : (
                <TrendIcon type={c.direction === 'up' ? 'trade-up' : 'trade-down'} className={styles.deltaGlyph} />
              )
            }
            className={clsx(styles.delta, ringed && styles.deltaRinged, bare && styles.deltaBare, bare && tone)}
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
