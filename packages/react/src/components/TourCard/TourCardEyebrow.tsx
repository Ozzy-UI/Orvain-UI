import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

/** A small caps label ("Try it", "Step 2"). */
export function TourCardEyebrow({ className, children }: PartProps) {
  return <span className={clsx(styles.eyebrow, className)}>{children}</span>;
}
