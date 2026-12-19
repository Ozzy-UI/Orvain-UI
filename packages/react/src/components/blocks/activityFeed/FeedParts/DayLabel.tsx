import type { ElementType } from 'react';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

export interface DayLabelProps {
  label: string;
  id?: string | undefined;
  /** The element. Default `span`. */
  as?: ElementType | undefined;
  className?: string | undefined;
}

/** DayLabel: "Today", "Yesterday", "Mon 2 Nov": small semibold muted text in normal case, no tracking. Internal to the activity feed and notification blocks. */
export function DayLabel({ label, id, as = 'span', className }: DayLabelProps) {
  return (
    <Text as={as} size={12} weight="semiBold" tone="muted" id={id} className={className ? `${styles.day} ${className}` : styles.day}>
      {label}
    </Text>
  );
}
