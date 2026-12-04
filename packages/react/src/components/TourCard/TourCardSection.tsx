import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

/** A padded block of the card (12px between its parts, `tight` 10px). */
export interface TourCardSectionProps extends PartProps {
  /** 10px between its parts instead of 12. */
  tight?: boolean | undefined;
}

export function TourCardSection({ tight = false, className, children }: TourCardSectionProps) {
  return <div className={clsx(styles.section, tight && styles.sectionTight, className)}>{children}</div>;
}
