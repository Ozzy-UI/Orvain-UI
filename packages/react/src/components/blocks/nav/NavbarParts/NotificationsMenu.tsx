import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { NavbarNotification } from '@orvain/utils';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { Avatar } from '../../../Avatar';
import { Heading } from '../../../Heading';
import { ListRow } from '../../../ListRow';
import { GlideBox } from './GlideBox';
import { KbdKey } from '../../../KbdKey';
import { NavPopover } from './NavPopover';
import { Sq } from './Sq';

export interface NotificationsMenuProps {
  open: boolean;
  trigger: HTMLElement | null;
  list: NavbarNotification[];
  onRead: (id: string) => void;
  onReadAll: () => void;
  onClose: (restore: boolean) => void;
}

export function NotificationsMenu({ open, trigger, list, onRead, onReadAll, onClose }: NotificationsMenuProps) {
  const { t, say, src } = useNavbarEnv();
  return (
    <NavPopover
      open={open}
      trigger={trigger}
      kind="dialog"
      label={t('data.navbar.notifications')}
      width={380}
      onClose={onClose}
      onPick={(it) => {
        const n = list.find((x) => x.id === it.dataset.pi);
        if (n?.unread) {
          onRead(n.id);
          say(t('data.navbar.markedRead', { title: n.title }));
        }
      }}
    >
      <div className={styles.popHd}>
        <Heading level={4} size={14} tone="inherit">{t('data.navbar.notifications')}</Heading>
        <span className={clsx(styles.lnkText, styles.mut)}>
          <FlatButton pill
            variant="quiet"
            size="2xs"
            bare
            inherit
            leftIcon={false}
            rightIcon={false}
            onClick={() => {
              onReadAll();
              say(t('data.navbar.allMarkedRead'));
            }}
          >
            {t('data.navbar.markAllRead')}
          </FlatButton>
        </span>
      </div>
      <GlideBox className={styles.ml}>
        {list.map((n) => (
          <ListRow
            key={n.id}
            className={styles.row}
            data-pi={n.id}
            data-gi
            aria-label={`${n.title}, ${n.meta}${n.unread ? `, ${t('data.navbar.unread')}` : ''}`}
            leading={n.image && src(n.image) ? <Avatar variant="soft" tone="brand" size={32} src={src(n.image)!} alt="" /> : <Sq icon={n.icon} tone={n.tone} round />}
            title={n.title}
            description={n.meta}
            trailing={<span className={clsx(styles.ud, !n.unread && styles.read)} aria-hidden="true" />}
          />
        ))}
      </GlideBox>
      <div className={styles.popFt}>
        <span>
          <KbdKey size="2xs" className={styles.kbd}>↑</KbdKey>
          <KbdKey size="2xs" className={styles.kbd}>↓</KbdKey> {t('data.navbar.toMove')}
        </span>
        <span className={styles.mlAuto}>
          <span className={clsx(styles.lnkText, styles.mut)}>
            <FlatButton pill variant="quiet" size="2xs" bare inherit leftIcon={false} rightIcon={false} onClick={() => say(t('data.navbar.opensInApp', { name: t('data.navbar.notificationSettings') }))}>
              {t('data.navbar.notificationSettings')}
            </FlatButton>
          </span>
        </span>
      </div>
    </NavPopover>
  );
}
