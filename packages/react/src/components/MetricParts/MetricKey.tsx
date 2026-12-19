import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { KeyValueList } from '../KeyValueList';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricKeyFact {
  label: string;
  value: ReactNode;
}
export interface MetricKeyProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The key figure (a `MetricValue`). */
  value: ReactNode;
  /** What it compares with (a `MetricComparison`), under the value. */
  comparison?: ReactNode;
  /** Label and value pairs, set as an inline list on the right. */
  facts?: MetricKeyFact[] | undefined;
}

/** The key row of a metric card: value and comparison stacked on the left, a short list of facts on the right. It wraps when the card is narrow. */
export const MetricKey = forwardRef<HTMLDivElement, MetricKeyProps>(({ value, comparison, facts, className, ...rest }, ref) => (
  <div ref={ref} className={clsx(styles.key, className)} {...rest}>
    <div className={styles.keyMain}>
      {value}
      {comparison}
    </div>
    {facts && facts.length > 0 ? <KeyValueList className={styles.keyFacts} layout="inline" size="sm" items={facts} /> : null}
  </div>
));
MetricKey.displayName = 'MetricKey';
