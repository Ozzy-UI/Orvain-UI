import type { MouseEvent } from 'react';
import { Badge } from '../../../Badge';
import { IconButton } from '../../../IconButton';
import { FeedTip } from './FeedTip';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

export interface UnreadDotProps {
  /** The row is unread: the dot is shown. Read, it fades out (the room it takes stays). */
  unread: boolean;
  /** `dot` (default) is a still mark. `button` is a round Icon Button around it that toggles read and unread. */
  as?: 'dot' | 'button' | undefined;
  /** `as="button"`: the button's name and its tooltip ("Mark as read"). */
  label?: string | undefined;
  /** `as="button"`: a keycap in the tooltip ("U"). */
  shortcut?: string | undefined;
  /** `as="button"`: pressing the dot. */
  onToggle?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
  className?: string | undefined;
}

/**
 * UnreadDot: the 8px brand dot of an unread row (an empty fill Badge). It fades with opacity, never moves.
 * As a button (`as="button"`) it is not a tab stop (the feed moves with the arrow keys); read, its
 * hover is an empty ring; a tooltip carries `label` and `shortcut`. Internal to the activity feed and notification blocks.
 */
export function UnreadDot({ unread, as = 'dot', label, shortcut, onToggle, className }: UnreadDotProps) {
  const dot = <Badge appearance="fill" intent="brand" type="empty" size="2xs" pill className={className ? `${styles.dot} ${className}` : styles.dot} data-on={unread ? 'true' : 'false'} data-unread-dot="" aria-hidden="true" />;
  if (as !== 'button') return dot;
  return (
    <FeedTip label={label ?? ''} {...(shortcut ? { shortcut } : {})}>
      <IconButton size={24} shape="round" className={styles.dotButton} data-act="read" tabIndex={-1} aria-label={label} onClick={onToggle}>
        {dot}
      </IconButton>
    </FeedTip>
  );
}
