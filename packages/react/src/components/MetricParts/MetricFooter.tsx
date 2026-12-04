import { forwardRef, type HTMLAttributes, type MouseEvent } from 'react';
import { clsx } from 'clsx';
import { enDataMetricParts } from '@orvain/utils';
import { Link } from '../Link';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricFooterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How fresh the number is: "2 min ago" under a day, "8 Nov, 09:40" after that. */
  updated?: string | undefined;
  /** The whole text instead of "Updated …" ("Checked every minute"). */
  text?: string | undefined;
  /** The full timestamp (ISO) of the freshness text. */
  dateTime?: string | undefined;
  /** Where the number comes from ("Stripe"). */
  source?: string | undefined;
  /** One quiet link ("View report"). */
  linkLabel?: string | undefined;
  href?: string | undefined;
  onLinkClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
}

/** Optional: how fresh the number is on the left, one quiet link on the right. */
export const MetricFooter = forwardRef<HTMLDivElement, MetricFooterProps>(
  ({ updated, text, dateTime, source, linkLabel, href, onLinkClick, className, ...rest }, ref) => {
    const t = useMessages(enDataMetricParts);
    return (
      <div ref={ref} className={clsx(styles.footer, className)} {...rest}>
        <span>
          {source ? `${source} · ` : ''}
          <time dateTime={dateTime}>{text ?? t('data.metricParts.updated', { time: updated ?? '' })}</time>
        </span>
        {linkLabel ? (
          href ? (
            <Link size={12} trailingIcon="arrow" href={href} onClick={onLinkClick}>
              {linkLabel}
            </Link>
          ) : (
            <Link size={12} trailingIcon="arrow" onClick={onLinkClick}>
              {linkLabel}
            </Link>
          )
        ) : null}
      </div>
    );
  },
);
MetricFooter.displayName = 'MetricFooter';
