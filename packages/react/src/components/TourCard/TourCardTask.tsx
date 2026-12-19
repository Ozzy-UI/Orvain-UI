import { clsx } from 'clsx';
import { iconCheck, iconTarget, type IconDefinition } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

export interface TourCardTaskProps extends PartProps {
  /** Done: the icon turns into an ink tick (it fades in); the row stays grey. */
  done?: boolean | undefined;
  /** The icon while it waits (a target). */
  icon?: IconDefinition | undefined;
}

/** The hands-on row: what to try in the app; a tick fades in once the user has done it. */
export function TourCardTask({ done = false, icon = iconTarget, className, children }: TourCardTaskProps) {
  return (
    <div className={clsx(styles.task, done && styles.taskDone, className)}>
      <span className={styles.taskIcon} aria-hidden="true">
        <span className={styles.taskTo}><IconBase icon={icon} size="sm" /></span>
        <span className={styles.taskOk}><IconBase icon={iconCheck} size="sm" /></span>
      </span>
      <span>{children}</span>
    </div>
  );
}
