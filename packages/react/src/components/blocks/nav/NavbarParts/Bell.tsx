import { useNavbarEnv } from './context';
import { Badge } from '../../../Badge';
import { IconButton } from '../../../IconButton';
import { RollText } from '../../../RollText';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { forwardRef } from 'react';
import { Ic } from './Ic';

export interface BellProps {
  unread: number;
  expanded: boolean;
  /** Changes each time the bell should ring. */
  ring?: number | undefined;
  onClick: () => void;
  /** Arrow Down while the notifications are closed. */
  onOpenMenu: () => void;
}

/** The bell with its rolling unread count: an Icon Button with a Badge on its corner. */
export const Bell = forwardRef<HTMLButtonElement, BellProps>(function Bell({ unread, expanded, ring, onClick, onOpenMenu }, ref) {
  const { t } = useNavbarEnv();
  return (
    <IconButton
      ref={ref}
      size={40}
      shape="round"
      className={clsx(styles.nbIb, styles.bell, styles.nf)}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-label={unread ? t('data.navbar.notificationsUnread', { count: unread }) : t('data.navbar.notifications')}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (!expanded) onOpenMenu();
        }
      }}
    >
      <span key={ring ?? 0} className={clsx(styles.bellIc, ring ? styles.ring : undefined)}>
        <Ic n="bell" size={18} />
      </span>
      <Badge intent="error" appearance="fill" size="2xs" pill className={clsx(styles.badge, unread === 0 && styles.zero)} aria-hidden="true">
        <RollText look="chars" value={unread > 99 ? '99+' : String(unread)} decorative className={styles.roll} />
      </Badge>
    </IconButton>
  );
});
