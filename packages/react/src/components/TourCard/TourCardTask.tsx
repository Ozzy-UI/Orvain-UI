import { clsx } from 'clsx';
import { iconCheck, iconMagicWand, type IconDefinition } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

export interface TourCardTaskProps extends PartProps {
  /** Done: the row turns green and its icon a check. */
  done?: boolean | undefined;
  /** The icon while it waits (a magic wand). */
  icon?: IconDefinition | undefined;
}

/** The hands-on row: what to try in the app; it ticks once the user has done it. */
export function TourCardTask({ done = false, icon = iconMagicWand, className, children }: TourCardTaskProps) {
  return (
    <div className={clsx(styles.task, done && styles.taskDone, className)}>
      <span className={styles.taskIcon} aria-hidden="true">
        <span className={styles.taskTo}><IconBase icon={icon} size={14} /></span>
        <span className={styles.taskOk}><IconBase icon={iconCheck} size={14} /></span>
      </span>
      <span>{children}</span>
    </div>
  );
}
