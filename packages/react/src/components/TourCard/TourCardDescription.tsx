import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

export interface TourCardDescriptionProps extends PartProps {
  /** The id the dialog is named or described by. */
  id?: string | undefined;
  /** Fades in when it changes (give it a new key per step). */
  swap?: boolean | undefined;
}

/** The title's and description's props. */
export type TourCardWordsProps = TourCardDescriptionProps;

/** The step description, muted. It describes the dialog. */
export function TourCardDescription({ id, swap = false, className, children }: TourCardDescriptionProps) {
  return <p id={id} className={clsx(styles.description, swap && styles.swap, className)}>{children}</p>;
}
