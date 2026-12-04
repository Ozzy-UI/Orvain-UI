import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';

export interface TourCardCounterProps {
  /** The word before the number ("Step"). */
  label: string;
  /** The current number ("02"; a rolling number is fine). */
  value: ReactNode;
  /** What follows it ("/ 04"). */
  of: string;
  className?: string | undefined;
}

/** "STEP 02 / 04": the step word, the current number in ink and the total. */
export function TourCardCounter({ label, value, of, className }: TourCardCounterProps) {
  return (
    <span className={clsx(styles.eyebrow, className)}>
      {label}
      <span className={styles.count}>{value}</span>
      <span className={styles.of}>{of}</span>
    </span>
  );
}
