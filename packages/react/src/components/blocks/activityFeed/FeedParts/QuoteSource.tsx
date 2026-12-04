import { enDataActivityFeed, enDataLists, formatAbsoluteTime } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import { SourceLogo } from './SourceLogo';
import { relativeTime } from './relativeTime';
import type { QuotedEntryData } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface QuoteSourceProps {
  entry: QuotedEntryData;
  now: Date;
}

/** The column on the left of a quoted entry: the source's logo, the time under it, a hairline down. */
export function QuoteSource({ entry, now }: QuoteSourceProps) {
  const t = useMessages(enDataActivityFeed, enDataLists);
  return (
    <div className={styles.qsrc}>
      <SourceLogo source={entry.source} />
      <ListTip label={formatAbsoluteTime(entry.at)}>
        <time className={styles.timeSm} dateTime={entry.at.toISOString()}>
          {relativeTime(t, entry.at, now)}
        </time>
      </ListTip>
      <span className={styles.vline} aria-hidden="true" />
    </div>
  );
}
