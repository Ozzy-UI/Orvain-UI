import { useRef } from 'react';
import { enDataActivityFeed } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useNow } from '../../../../internal/useNow';
import { FeedDay, FeedEventRow, FeedShell, feedKeys, useFeedState, type FeedDayData, type FeedEventData } from '../FeedParts';
import type { FeedBlockState } from '../FeedParts/types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface EventRowsBlockProps {
  /** The heading. Default "Activity". */
  title?: string;
  /** The line under it (the thread and its channel). */
  subtitle?: string;
  /** The events, grouped by day, newest first. */
  days: FeedDayData[];
  /** What "now" is for the relative times. Defaults to the real clock. */
  now?: Date;
  /** An event was read (focus or click) or marked unread (U). */
  onReadChange?: (id: string, read: boolean) => void;
  onMarkAllRead?: () => void;
  /** Open in the channel was pressed (or Enter on the row). */
  onOpenChannel?: (event: FeedEventData) => void;
  /** Copy link was pressed. */
  onCopyLink?: (event: FeedEventData) => void;
  className?: string;
  /** `loading` (Skeleton rows), `empty` or `error` (with Try again) instead of the rows. Default `ready`. */
  state?: FeedBlockState;
  /** Try again was pressed in the error look. */
  onRetry?: () => void;
}

/**
 * Event rows (Refined): what the system writes into a thread, as Inbox rows
 * with a time, a day and a voice. A face or an icon square, one sentence with
 * the actor and the objects in ink, the time with its full date in a tooltip,
 * a dot that settles once the row is read. Open in the channel and Copy link
 * ride a small pill over the corner on hover or focus; Copy link turns into a
 * check and an ink toast confirms. Keys: arrows, Page Up and Down, Home and End
 * move between rows, the right arrow steps into the actions, Enter opens the
 * channel, U marks a row unread.
 */
export function EventRowsBlock({ title, subtitle, days, now, className, state = 'ready', onRetry, onReadChange, onMarkAllRead, onOpenChannel, onCopyLink }: EventRowsBlockProps) {
  const t = useMessages(enDataActivityFeed);
  const { now: clock } = useNow(now);
  const all = days.flatMap((d) => d.events);
  const feed = useFeedState(all, { onReadChange, onMarkAllRead, onOpenChannel, onCopyLink });
  const listRef = useRef<HTMLDivElement | null>(null);
  return (
    <FeedShell title={title ?? t('data.activityFeed.activity')} subtitle={subtitle} unreadCount={feed.unreadCount} markAll onMarkAllRead={() => feed.markAll(t('data.activityFeed.allMarkedRead'))} toast={feed.toast} onToastDone={feed.closeToast} announcement={feed.announcement} className={className} state={state} onRetry={onRetry}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrow keys bubble up from the focusable rows inside the feed */}
      <div ref={listRef} className={styles.list} role="region" aria-label={title ?? t('data.activityFeed.activity')} onKeyDown={(e) => feedKeys(listRef.current, e)}>
        {days.map((d) => (
          <FeedDay key={d.label} label={d.label}>
            {d.events.map((e) => (
              <FeedEventRow
                key={e.id}
                event={e}
                unread={feed.unread(e.id)}
                now={clock}
                copied={feed.copied === e.id}
                onRead={feed.markRead}
                onUnread={(id) => feed.markUnread(id, t('data.activityFeed.markedUnread'))}
                onOpenChannel={(ev) => feed.openChannel(ev, t('data.activityFeed.opening', { channel: ev.channel ?? '' }))}
                onCopy={(ev) => feed.copy(ev, t('data.activityFeed.linkCopied'))}
              />
            ))}
          </FeedDay>
        ))}
      </div>
    </FeedShell>
  );
}
