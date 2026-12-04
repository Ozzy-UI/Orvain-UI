import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

/** A row on top of the step: its parts side by side, the last one pushed to the end. */
export function TourCardHeader({ className, children }: PartProps) {
  return <div className={clsx(styles.header, className)}>{children}</div>;
}
