import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/MapCallout/MapCalloutParts.module.css';

export interface MapCalloutFigureProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The figure ("$212", "31%"); leave out for a callout with no number (a closed zone). */
  value?: ReactNode;
  /** The small unit after it ("k", "%"). */
  unit?: ReactNode;
  /** At the end of the row: a Badge, the growth. */
  trailing?: ReactNode;
}

/** One big light value with its small unit and something at the end. */
export function MapCalloutFigure({ value, unit, trailing, className, ...rest }: MapCalloutFigureProps) {
  return (
    <div className={clsx(styles.figure, className)} data-bare={value == null ? '' : undefined} {...rest}>
      {value != null && (
        <span className={styles.value}>
          {value}
          {unit != null && <small className={styles.unit}>{unit}</small>}
        </span>
      )}
      {trailing != null && <span className={styles.trailing}>{trailing}</span>}
    </div>
  );
}
