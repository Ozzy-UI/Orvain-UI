import { clsx } from 'clsx';
import { iconArrowUpRight, iconCheckStraight, iconEditorLink } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import { IconButton } from '../../../IconButton';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import type { FeedEventData } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedActionButtonsProps {
  event: FeedEventData;
  copied: boolean;
  onOpenChannel: (event: FeedEventData) => void;
  onCopy: (event: FeedEventData) => void;
}

/** A row's quiet actions (Open in the channel, Copy link): the buttons of the tray. They are reached by the right arrow, not by Tab. */
export function FeedActionButtons({ event, copied, onOpenChannel, onCopy }: FeedActionButtonsProps) {
  const t = useMessages(enDataActivityFeed);
  const channel = event.channel;
  return (
    <>
      {channel ? (
        <ListTip label={t('data.activityFeed.openIn', { channel })}>
          <IconButton
            size={28}
            shape="round"
            icon={iconArrowUpRight}
            data-act=""
            tabIndex={-1}
            aria-label={t('data.activityFeed.openIn', { channel })}
            onClick={(e) => {
              e.stopPropagation();
              onOpenChannel(event);
            }}
          />
        </ListTip>
      ) : null}
      <ListTip label={t('data.activityFeed.copyLink')}>
        <IconButton
          size={28}
          shape="round"
          icon={copied ? iconCheckStraight : iconEditorLink}
          className={clsx(copied && styles.copyDone)}
          data-act=""
          tabIndex={-1}
          aria-label={copied ? t('data.activityFeed.linkCopied') : t('data.activityFeed.copyLink')}
          onClick={(e) => {
            e.stopPropagation();
            onCopy(event);
          }}
        />
      </ListTip>
    </>
  );
}
