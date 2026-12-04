import { clsx } from 'clsx';
import { enDataActivityFeed } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FeedActionButtons } from './FeedActionButtons';
import type { FeedEventData } from './types';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';
import { ButtonGroup } from '../../../ButtonGroup';

export interface FeedActionsProps {
  event: FeedEventData;
  copied: boolean;
  /** Centre the pill on the row's height instead of its corner. */
  mid?: boolean;
  onOpenChannel: (event: FeedEventData) => void;
  onCopy: (event: FeedEventData) => void;
}

/** The pill of quiet actions over a rail row's corner. The buttons are reached by the right arrow, not by Tab. */
export function FeedActions({ event, copied, mid = false, onOpenChannel, onCopy }: FeedActionsProps) {
  const t = useMessages(enDataActivityFeed);
  return (
    <ButtonGroup className={clsx(parts.tray, mid && styles.trayMid)} look="tray" ownButtons label={t('data.activityFeed.actions')}>
      <FeedActionButtons event={event} copied={copied} onOpenChannel={onOpenChannel} onCopy={onCopy} />
    </ButtonGroup>
  );
}
