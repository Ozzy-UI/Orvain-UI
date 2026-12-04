import { clsx } from 'clsx';
import { iconBell, iconCheckDouble } from '@orvain/icons';
import { enDataNotifications, nfUnread, type NfState, type NotificationsStore } from '@orvain/utils';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** The header count: a brand "3 new" capsule that rolls (grey "All read" at zero), or a badge on the bell. */
export interface NfHeaderProps {
  state: NfState;
  store: NotificationsStore;
  title: string;
  subtitle?: string | undefined;
  bell: boolean;
  badge: boolean;
  sub: boolean;
}

export function NfHeader({ state, store, title, subtitle, bell, badge, sub }: NfHeaderProps) {
  const t = useMessages(enDataNotifications);
  const n = nfUnread(state);
  return (
    <div className={styles.hd}>
      {bell ? (
        <span className={styles.bellW} aria-hidden="true">
          <span key={state.ring} className={clsx(styles.bellSq, state.ring > 0 && styles.bellRing)}>
            <IconBase icon={iconBell} size={18} strokeWidth={1.6} />
          </span>
          {badge ? (
            <Badge type="numberOnly" intent="brand" appearance="fill" size="2xs" pill className={clsx(styles.bdg, !n && styles.bdgZero)} label={<RollText look="digits" className={listRollClass} value={String(n)} />} />
          ) : null}
        </span>
      ) : null}
      <div className={styles.hdText}>
        <span className={styles.ttl}>
          <h3 className={styles.hdTitle}>{title}</h3>
          {!badge ? (
            <Badge type="withDot" dotSize="md" appearance="soft" intent={n ? 'brand' : 'neutral'} size="xs" pill label={n ? <RollText look="digits" className={listRollClass} value={t('data.notifications.newCount', { count: n })} /> : t('data.notifications.allRead')} />
          ) : null}
        </span>
        {sub && subtitle ? <Text size={14} weight="inherit" tone="muted" leading={1.45} tracking="inherit" className={styles.hdSub}>{subtitle}</Text> : null}
      </div>
      <div className={styles.hdEnd}>
        <FlatButton variant="tertiary" intent="neutral" size="xs" pill swapLeftIcon={<IconBase icon={iconCheckDouble} size={14} strokeWidth={1.6} />} rightIcon={false} className={styles.dis} data-markall="" aria-disabled={!n} onClick={() => n && store.markAll()}>
          
          {t('data.notifications.markAllRead')}
        </FlatButton>
      </div>
    </div>
  );
}

