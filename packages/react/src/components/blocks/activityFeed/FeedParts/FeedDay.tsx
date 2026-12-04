import { useId, type ReactNode } from 'react';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedDayProps {
  label: string;
  children: ReactNode;
}

/** A day of the feed: a small overline and its rows. Internal to the activity feed blocks. */
export function FeedDay({ label, children }: FeedDayProps) {
  const id = useId();
  return (
    <>
      <div className={styles.day}>
        <span className={parts.ovl} id={id}>
          {label}
        </span>
      </div>
      <div className={styles.group} role="group" aria-labelledby={id}>
        {children}
      </div>
    </>
  );
}
