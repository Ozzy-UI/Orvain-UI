import type { ReactNode } from 'react';
import { Text, type TextTone } from '../../../Text';
import { FeedTip } from './FeedTip';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

export interface FeedTimeProps {
  /** The short time ("4m", "Mon"). */
  children: ReactNode;
  /** The full date for a `<time datetime>` and, with `full`, the tooltip. */
  dateTime?: string | undefined;
  /** The full date and time in the tooltip ("Monday, 2 November, 14:05"). Without it, no tooltip. */
  full?: string | undefined;
  /** Default `muted`. */
  tone?: TextTone | undefined;
  /** Default `regular`. */
  weight?: 'regular' | 'medium' | undefined;
  className?: string | undefined;
}

/** FeedTime: a row's time in small tabular text; hovering or focusing it shows the full date in a tooltip. Internal to the activity feed and notification blocks. */
export function FeedTime({ children, dateTime, full, tone = 'muted', weight = 'regular', className }: FeedTimeProps) {
  const text = (
    <Text as="span" size={12} weight={weight} tone={tone} leading="inherit" numeric className={className ? `${styles.time} ${className}` : styles.time}>
      {dateTime ? <time dateTime={dateTime}>{children}</time> : children}
    </Text>
  );
  return full ? <FeedTip label={full}>{text}</FeedTip> : text;
}
