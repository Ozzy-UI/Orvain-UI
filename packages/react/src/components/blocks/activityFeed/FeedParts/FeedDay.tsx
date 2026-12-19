import { useId, type ReactNode } from 'react';
import { DayLabel } from './DayLabel';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedDayProps {
  label: string;
  children: ReactNode;
}

/** A day of the feed: its DayLabel and its rows. Internal to the activity feed blocks. */
export function FeedDay({ label, children }: FeedDayProps) {
  const id = useId();
  return (
    <>
      <div className={styles.day}>
        <DayLabel label={label} id={id} />
      </div>
      <div className={styles.group} role="group" aria-labelledby={id}>
        {children}
      </div>
    </>
  );
}
