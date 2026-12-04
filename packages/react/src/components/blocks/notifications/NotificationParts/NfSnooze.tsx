import { useRef, useState } from 'react';
import { iconAlarm, iconCalendar, iconClock } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { ListTip } from '../../lists/ListParts/ListTip';
import { PopMenu } from '../../textareas/TextAreaParts/PopMenu';
import { SNOOZE_KEYS, useSnoozeText } from './nfSnoozeText';
import ta from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

/** The Snooze button and its APG menu: Later today, Tomorrow, Next week, each with its time. */
export interface NfSnoozeProps {
  store: NotificationsStore;
  item: NfItem;
  now: Date;
  onHold: (on: boolean) => void;
}

export function NfSnooze({ store, item, now, onHold }: NfSnoozeProps) {
  const t = useMessages(enDataNotifications);
  const x = useSnoozeText();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const close = (restore: boolean) => {
    setOpen(false);
    onHold(false);
    if (restore) btn.current?.focus({ preventScroll: true });
  };
  return (
    <span ref={anchor} className={styles.anch}>
      <ListTip label={t('data.notifications.snooze')} shortcut="H">
        <IconButton
          ref={btn}
          size={28}
          shape="round"
          icon={iconAlarm}
          data-act="snz"
          tabIndex={-1}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t('data.notifications.snooze')}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
            onHold(!open);
          }}
        />
      </ListTip>
      <PopMenu open={open} onClose={close} anchor={anchor.current} trigger={btn.current} label={t('data.notifications.snoozeUntil')} below alignEnd className={ta.menuCard}>
        {SNOOZE_KEYS.map((k) => (
          <DropdownMenuItem
            key={k}
            rowSize={40}
            showCheckbox={false}
            showSubLabel={false}
            label={x.label(k)}
            leading={<IconBase icon={k === 'later' ? iconClock : iconCalendar} size={18} strokeWidth={1.6} />}
            showArrow
            swapArrow={<span className={styles.menuMeta}>{x.when(k, now)}</span>}
            data-k={k}
            onClick={() => {
              close(false);
              store.snooze(item.id, k);
            }}
          />
        ))}
      </PopMenu>
    </span>
  );
}

