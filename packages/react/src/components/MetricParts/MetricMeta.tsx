import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { narrowDashes } from './narrowDashes';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricMetaItem {
  /** The label; with no `value` it reads as plain text ("October 2026"). */
  label: string;
  value?: string | undefined;
}
export interface MetricMetaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Up to four pairs: percentiles, counts, averages. */
  items: MetricMetaItem[];
}

/** Small label and value pairs that qualify the key value. */
export const MetricMeta = forwardRef<HTMLDivElement, MetricMetaProps>(({ items, className, ...rest }, ref) => (
  <div ref={ref} className={clsx(styles.metaWrap, className)} {...rest}>
    <ul className={styles.meta}>
      {items.map((it) => (
        <li key={it.label}>
          <span className={styles.metaLabel}>{narrowDashes(it.label)}</span>{it.value != null ? <> <span className={styles.metaValue}>{narrowDashes(it.value)}</span></> : null}
        </li>
      ))}
    </ul>
  </div>
));
MetricMeta.displayName = 'MetricMeta';
