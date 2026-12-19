import { iconAlarm, iconCalendar, iconClock } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FeedMenu } from '../../activityFeed/FeedParts/FeedMenu';
import { SNOOZE_KEYS, useSnoozeText } from './nfSnoozeText';

/** The Snooze button and its menu (the shared FeedMenu): Later today, Tomorrow, Next week, each with its time at the row's end. */
export interface NfSnoozeProps {
  store: NotificationsStore;
  item: NfItem;
  now: Date;
  onHold: (on: boolean) => void;
}

export function NfSnooze({ store, item, now, onHold }: NfSnoozeProps) {
  const t = useMessages(enDataNotifications);
  const x = useSnoozeText();
  return (
    <FeedMenu
      label={t('data.notifications.snooze')}
      shortcut="H"
      act="snz"
      icon={iconAlarm}
      onOpenChange={onHold}
      items={SNOOZE_KEYS.map((k) => ({
        key: k,
        label: x.label(k),
        icon: k === 'later' ? iconClock : iconCalendar,
        meta: x.when(k, now),
        onSelect: () => store.snooze(item.id, k),
      }))}
    />
  );
}
