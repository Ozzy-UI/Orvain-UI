import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { TourCardWordsProps } from './TourCardDescription';

/** The step title: 16/700 (`size="lg"`: 18). It names the dialog. */
export interface TourCardTitleProps extends TourCardWordsProps {
  size?: 'md' | 'lg' | undefined;
}

export function TourCardTitle({ id, swap = false, size = 'md', className, children }: TourCardTitleProps) {
  return <p id={id} className={clsx(styles.title, size === 'lg' && styles.titleLg, swap && styles.swap, className)}>{children}</p>;
}
