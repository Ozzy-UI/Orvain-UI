import { clsx } from 'clsx';
import { iconBell, iconCheckDouble } from '@orvain/icons';
import { enDataNotifications, nfUnread, type NfState, type NotificationsStore } from '@orvain/utils';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { IconTile } from '../../../IconTile';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** The header count: a soft "3 new" badge that rolls (brand while something is unread, neutral "All read" at zero), or the same count on the bell. */
export interface NfHeaderProps {
  state: NfState;
  store: NotificationsStore;
  title: string;
  subtitle?: string | undefined;
  bell: boolean;
  badge: boolean;
  sub: boolean;
  /** The rows are still loading: no count yet, so no badge. */
  loading?: boolean;
}

export function NfHeader({ state, store, title, subtitle, bell, badge, sub, loading = false }: NfHeaderProps) {
  const t = useMessages(enDataNotifications);
  const n = nfUnread(state);
  return (
    <div className={styles.hd}>
      {bell ? (
        <span className={styles.bellW} aria-hidden="true">
          <IconTile appearance="soft" intent="neutral" size={36} icon={iconBell} />
          {badge && !loading ? (
            <Badge type="numberOnly" intent={n ? 'brand' : 'neutral'} appearance="soft" size="2xs" pill className={clsx(styles.bdg, !n && styles.bdgZero)} label={<RollText look="digits" className={listRollClass} value={String(n)} />} />
          ) : null}
        </span>
      ) : null}
      <div className={styles.hdText}>
        <span className={styles.ttl}>
          <Text as="h3" size={18} weight="bold" tone="primary" leading={1.3} className={styles.hdTitle}>
            {title}
          </Text>
          {!badge && !loading ? (
            <Badge appearance="soft" intent={n ? 'brand' : 'neutral'} size="xs" pill label={n ? <RollText look="digits" className={listRollClass} value={t('data.notifications.newCount', { count: n })} /> : t('data.notifications.allRead')} />
          ) : null}
        </span>
        {sub && subtitle ? (
          <Text size={14} tone="muted" leading={1.45} className={styles.hdSub}>
            {subtitle}
          </Text>
        ) : null}
      </div>
      <div className={styles.hdEnd}>
        <FlatButton variant="tertiary" intent="neutral" size="xs" pill swapLeftIcon={<IconBase icon={iconCheckDouble} size={14} strokeWidth={1.6} />} rightIcon={false} className={styles.dis} data-markall="" aria-disabled={!n} onClick={() => n && store.markAll()}>
          {t('data.notifications.markAllRead')}
        </FlatButton>
      </div>
    </div>
  );
}
