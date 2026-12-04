import { clsx } from 'clsx';
import { iconArrowUpRight, iconCheckStraight, iconEditorLink, iconReply } from '@orvain/icons';
import { enDataActivityFeed, enDataLists } from '@orvain/utils';
import { Avatar } from '../../../Avatar';
import { IconBase } from '../../../Icon/IconBase';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import { relativeTime } from './relativeTime';
import type { QuotedEntryData } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface QuoteHeadProps {
  entry: QuotedEntryData;
  now: Date;
  copied: boolean;
  onReply: () => void;
  onCopy: () => void;
  onOpen: () => void;
}

/** The author, the sentence, Reply and Copy link, and Open in the source at the top right (quiet until hover or focus). */
export function QuoteHead({ entry, now, copied, onReply, onCopy, onOpen }: QuoteHeadProps) {
  const t = useMessages(enDataActivityFeed, enDataLists);
  return (
    <div className={styles.qhead}>
      <span className={styles.avBox} aria-hidden="true">
        <Avatar variant="memoji" src={entry.author.face} size={40} aria-hidden />
        <span className={styles.pres} />
      </span>
      <div className={styles.qbody}>
        <p className={styles.qline}>
          <b>{entry.author.name}</b> {t('data.activityFeed.sentTo')} <span className={styles.ch}>{entry.channel}</span>
          <span className={styles.qtimeIn}>
            {' · '}
            {relativeTime(t, entry.at, now)}
          </span>
        </p>
        <div className={styles.qacts}>
          <FlatButton variant="tertiary" intent="neutral" size="3xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconReply} size={15} />} onClick={onReply}>
            {t('data.activityFeed.replyIn', { source: entry.source })}
          </FlatButton>
          <FlatButton variant="tertiary" intent="neutral" size="3xs" pill rightIcon={false} className={clsx(copied && styles.tbOn)} swapLeftIcon={<IconBase icon={copied ? iconCheckStraight : iconEditorLink} size={15} />} onClick={onCopy}>
            {copied ? t('data.activityFeed.linkCopied') : t('data.activityFeed.copyLink')}
          </FlatButton>
        </div>
      </div>
      <div className={styles.qside}>
        <ListTip label={t('data.activityFeed.openIn', { channel: entry.source })}>
          <IconButton size={28} shape="round" icon={iconArrowUpRight} aria-label={t('data.activityFeed.openIn', { channel: entry.source })} onClick={onOpen} />
        </ListTip>
      </div>
    </div>
  );
}
