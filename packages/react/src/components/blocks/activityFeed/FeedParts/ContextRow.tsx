import { enDataActivityFeed, enDataLists, formatAbsoluteTime } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FeedFace } from './FeedFace';
import { FeedTime } from './FeedTime';
import { relativeTime } from './relativeTime';
import type { QuoteContextMessage } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface ContextRowProps {
  /** The message before or after the quote. */
  message: QuoteContextMessage;
  /** What "now" is for the relative time. */
  now: Date;
}

/** One message of the context peek: a face, the name and time, the text. Internal to the activity feed blocks. */
export function ContextRow({ message, now }: ContextRowProps) {
  const t = useMessages(enDataActivityFeed, enDataLists);
  return (
    <div className={styles.ctx}>
      <FeedFace src={message.face} name={message.name} size={24} />
      <div className={styles.ctxBody}>
        <div className={styles.ctxMeta}>
          <b>{message.name}</b>
          <FeedTime dateTime={message.at.toISOString()} full={formatAbsoluteTime(message.at)}>
            {relativeTime(t, message.at, now)}
          </FeedTime>
        </div>
        <p>{message.text}</p>
      </div>
    </div>
  );
}
