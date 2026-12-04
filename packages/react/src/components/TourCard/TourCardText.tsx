import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

/** The title and description, 6px apart; `center` centres them. */
export interface TourCardTextProps extends PartProps {
  align?: 'start' | 'center' | undefined;
}

export function TourCardText({ align = 'start', className, children }: TourCardTextProps) {
  return <div className={clsx(styles.text, align === 'center' && styles.textCenter, className)}>{children}</div>;
}
