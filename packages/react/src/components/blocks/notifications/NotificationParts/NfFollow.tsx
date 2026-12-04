import { iconCheck } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

export interface NfFollowProps {
  store: NotificationsStore;
  item: NfItem;
}

/** Follow back, and Following once it is pressed. Internal to the notifications blocks. */
export function NfFollow({ store, item }: NfFollowProps) {
  const t = useMessages(enDataNotifications);
  return item.following ? (
    <FlatButton variant="white" size="xs" pill leftIcon={false} rightIcon={false} data-act="fol" tabIndex={-1} aria-pressed="true" onClick={() => store.follow(item.id)}>
      <span className={styles.sw}>
        <IconBase icon={iconCheck} size={14} strokeWidth={2} />
        {t('data.notifications.following')}
      </span>
    </FlatButton>
  ) : (
    <FlatButton variant="primary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} data-act="fol" tabIndex={-1} aria-pressed="false" onClick={() => store.follow(item.id)}>
      <span className={styles.sw}>{t('data.notifications.followBack')}</span>
    </FlatButton>
  );
}

