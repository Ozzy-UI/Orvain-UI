import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import type { IconSource } from '@orvain/icons';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

export interface ListCardRow {
  key: string;
  /** A glyph before the text. */
  icon?: IconSource | undefined;
  /** Any node before the text (a face), instead of `icon`. */
  lead?: ReactNode;
  text: ReactNode;
  /** The row's end: a count, a time, a badge. */
  end?: ReactNode;
}

export interface ListCardRowsProps {
  rows: readonly ListCardRow[];
  /** What the list is called. */
  label?: string | undefined;
  className?: string | undefined;
}

/**
 * ListCardRows: a soft card (surface-softer, radius lg) of rows, each an icon, a line of text and something at its end,
 * at least 40 high. For the thread's commits, a panel's stats and profile lines. Internal to the activity feed and notification blocks.
 */
export function ListCardRows({ rows, label, className }: ListCardRowsProps) {
  return (
    <div className={clsx(styles.card, className)} role="list" aria-label={label}>
      {rows.map((r) => (
        <div key={r.key} className={styles.cardRow} role="listitem">
          {r.lead != null ? <span className={styles.cardIcon}>{r.lead}</span> : r.icon != null ? <span className={styles.cardIcon}><IconBase icon={r.icon} size={18} strokeWidth={1.6} /></span> : null}
          <Text as="span" size={14} leading={1.4} tone="secondary" className={styles.cardText}>
            {r.text}
          </Text>
          {r.end != null ? <span className={styles.cardEnd}>{r.end}</span> : null}
        </div>
      ))}
    </div>
  );
}
