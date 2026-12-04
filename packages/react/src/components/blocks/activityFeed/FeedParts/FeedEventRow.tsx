import type { KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { enDataActivityFeed, enDataLists, feedPlain, formatAbsoluteTime } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FeedRow } from '../../../FeedRow';
import { ListTile } from '../../lists/ListParts/ListTile';
import { ListTip } from '../../lists/ListParts/ListTip';
import { FeedActionButtons } from './FeedActionButtons';
import { FeedSentence } from './FeedSentence';
import { relativeTime } from './relativeTime';
import type { FeedEventData } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedEventRowProps {
  event: FeedEventData;
  unread: boolean;
  now: Date;
  /** Inside a stack: a smaller lead, the actions take the time's slot. */
  compact?: boolean;
  /** Arrived just now: it eases in. */
  arriving?: boolean;
  /** One tab stop each; -1 while the row is not reachable (a closed stack). */
  tabIndex?: number;
  /** The copy button shows its check. */
  copied: boolean;
  onRead: (id: string) => void;
  onUnread: (id: string) => void;
  onOpenChannel: (event: FeedEventData) => void;
  onCopy: (event: FeedEventData) => void;
}

/**
 * One event of the activity feed on the shared Feed Row: a face or an icon square, one sentence,
 * the time with an unread dot, and a pill of quiet actions (Open in the channel,
 * Copy link) over the corner on hover or focus. Reading it (focus or click)
 * settles the dot. Keys: Enter opens the channel (or copies the link), U marks
 * it unread, the right arrow steps into the actions and Escape back.
 */
export function FeedEventRow({ event, unread, now, compact = false, arriving = false, tabIndex = 0, copied, onRead, onUnread, onOpenChannel, onCopy }: FeedEventRowProps) {
  const t = useMessages(enDataActivityFeed, enDataLists);
  const relative = relativeTime(t, event.at, now);
  const absolute = formatAbsoluteTime(event.at);
  const label = [unread ? t('data.activityFeed.unreadPrefix') : '', `${feedPlain(event.sentence)}.`, absolute].filter(Boolean).join(' ');
  const channel = event.channel;
  const act = (e: KeyboardEvent<HTMLElement>) => {
    const row = e.currentTarget;
    if (e.target === row) {
      if (e.key === 'ArrowRight') {
        const first = row.querySelector<HTMLElement>('[data-act]');
        if (first) {
          e.preventDefault();
          first.focus();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (channel) onOpenChannel(event);
        else onCopy(event);
      } else if (e.key.toLowerCase() === 'u') {
        e.preventDefault();
        onUnread(event.id);
      }
    } else if (e.key === 'Escape' || e.key === 'ArrowLeft') {
      e.preventDefault();
      row.focus();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
    }
  };
  return (
    <FeedRow
      className={clsx(arriving && styles.arrive)}
      tabIndex={tabIndex}
      data-nav=""
      data-id={event.id}
      aria-label={label}
      aria-keyshortcuts="u"
      onFocus={(e) => {
        if (e.target === e.currentTarget) onRead(event.id);
      }}
      onClick={() => onRead(event.id)}
      onKeyDown={act}
      look={compact ? 'nested' : 'plain'}
      compact={compact}
      unread={unread}
      face={event.lead.face}
      lead={event.lead.face || !event.lead.icon ? undefined : <ListTile icon={event.lead.icon} tone={event.lead.tone ?? 'ink'} size={compact ? 'sm' : 'md'} />}
      sentence={<FeedSentence segs={event.sentence} />}
      line={event.line ? <FeedSentence segs={event.line} /> : undefined}
      time={
        <ListTip label={absolute}>
          <time dateTime={event.at.toISOString()}>{relative}</time>
        </ListTip>
      }
      actionsAt={compact ? 'middle' : 'corner'}
      actionsLabel={t('data.activityFeed.actions')}
      actions={<FeedActionButtons event={event} copied={copied} onOpenChannel={onOpenChannel} onCopy={onCopy} />}
    />
  );
}
