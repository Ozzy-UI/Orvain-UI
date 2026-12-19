import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { compactNumber, metricDigits } from '@orvain/utils';
import { AnimatedNumber } from '../AnimatedNumber';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricValueProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The number. From 10,000 up, `compact` shows three significant figures (12.5k). */
  value: number | string;
  /** After the number: ms, dB, %, h. */
  unit?: string | undefined;
  /** Before the number: $, €. */
  currency?: string | undefined;
  /**
   * `sm` 24 · `md` 32 · `lg` 40 (default `lg`; steps down in narrow cards) · `xl` 48.
   * `inherit` takes the type size of where it sits (a hero or section figure sized by its block).
   */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'inherit';
  /**
   * `metric` (default): weight 600, 1.1 line height, −2% tracking, the figure of
   * the metric cards. `stat`: the Key Value Stat figure, weight 700, −1% tracking,
   * on the type scale's line heights (24/30, 32/38, 40/48). `display`: the big
   * figure of a marketing section, weight 700, one line high, −4% tracking,
   * with a small semi-bold unit beside it.
   */
  variant?: 'metric' | 'stat' | 'display';
  /** Show large numbers as 12.5k, 248k, 1.24M. */
  compact?: boolean;
  /** Roll the digits to the new value when it changes. */
  roll?: boolean;
  /**
   * Count from the last value to the new one (numbers only): `true` takes 900 ms,
   * a number is the time in ms. With reduced motion it jumps.
   */
  count?: boolean | number;
  /** Decimal places of a number (default: as it comes). */
  decimals?: number | undefined;
  /** What a screen reader hears (default: the full value with its unit). */
  label?: string;
}
const SIZE: Record<NonNullable<MetricValueProps['size']>, string | undefined> = { sm: styles.sizeS, md: styles.sizeM, lg: styles.sizeL, xl: styles.sizeXl, inherit: undefined };
const VARIANT: Record<NonNullable<MetricValueProps['variant']>, string | undefined> = { metric: undefined, stat: styles.stat, display: styles.display };

/** The number a metric card leads with: sizes on the type scale, three looks (`variant`), units and currency, compact figures, rolling digits and counting. */
export const MetricValue = forwardRef<HTMLSpanElement, MetricValueProps>(
  ({ value, unit, currency, size = 'lg', variant = 'metric', compact, roll, count, decimals, label, className, ...rest }, ref) => {
    const places = decimals == null ? undefined : { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
    const full = (n: number) => n.toLocaleString('en-US', places);
    const text = (n: number) => (compact ? compactNumber(n) : full(n));
    const shown = typeof value === 'number' ? text(value) : value;
    const spoken = label ?? `${currency ?? ''}${typeof value === 'number' ? full(value) : value}${unit ? ` ${unit}` : ''}`;
    return (
      <span ref={ref} className={clsx(styles.value, SIZE[size], VARIANT[variant], className)} {...rest}>
        <span aria-hidden="true" style={{ display: 'contents' }}>
          {currency ? <span className={styles.currency}>{currency}</span> : null}
          {roll ? (
            <span className={styles.digits}>
              {metricDigits(shown).map((c, i, all) =>
                c.strip.length ? (
                  <span key={all.length - i} className={styles.digit}>
                    <span className={styles.sizer}>{c.char}</span>
                    <span className={styles.strip} style={{ ['--digit' as string]: Number(c.char), ['--i' as string]: i }}>
                      {c.strip.map((d) => (
                        <span key={d}>{d}</span>
                      ))}
                    </span>
                  </span>
                ) : (
                  <span key={all.length - i}>{c.char}</span>
                ),
              )}
            </span>
          ) : count && typeof value === 'number' ? (
            <AnimatedNumber value={value} format={(n) => text(decimals == null && Number.isInteger(value) ? Math.round(n) : n)} {...(typeof count === 'number' ? { duration: count } : {})} />
          ) : (
            <span>{shown}</span>
          )}
          {unit ? <span className={styles.unit}>{unit}</span> : null}
        </span>
        <VisuallyHidden>{spoken}</VisuallyHidden>
      </span>
    );
  },
);
MetricValue.displayName = 'MetricValue';
