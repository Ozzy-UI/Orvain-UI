import { clsx } from 'clsx';
import { ProgressBar } from '../ProgressBar';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';

/** A thin progress line, `value` 0 to 100; it grows when the step changes. */
export interface TourCardLineProps {
  /** 0 to 100. */
  value: number;
  className?: string | undefined;
}

export function TourCardLine({ value, className }: TourCardLineProps) {
  return (
    <ProgressBar className={clsx(styles.line, className)} value={value} intent="ink" size="3" aria-hidden="true" />
  );
}
