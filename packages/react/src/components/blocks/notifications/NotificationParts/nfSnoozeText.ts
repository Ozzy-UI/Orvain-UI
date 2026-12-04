import { enDataNotifications, type NfSnoozeKey } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/** The tomorrow and next-Monday weekday names the snooze menu shows. */
export function nfSnoozeDays(now: Date) {
  const d = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n).toLocaleDateString('en-US', { weekday: 'short' });
  const toMonday = ((8 - now.getDay()) % 7) || 7;
  return { tomorrow: d(1), week: d(toMonday) };
}

export const SNOOZE_KEYS: NfSnoozeKey[] = ['later', 'tomorrow', 'week'];

/** The words of the snooze options: the menu rows, the toast and the “Back at” tag. */
export function useSnoozeText() {
  const t = useMessages(enDataNotifications);
  return {
    label: (k: NfSnoozeKey) => t(k === 'later' ? 'data.notifications.snoozeLater' : k === 'tomorrow' ? 'data.notifications.snoozeTomorrow' : 'data.notifications.snoozeWeek'),
    when: (k: NfSnoozeKey, now: Date) => (k === 'later' ? t('data.notifications.whenLater') : t('data.notifications.whenDay', { day: nfSnoozeDays(now)[k === 'tomorrow' ? 'tomorrow' : 'week'] })),
    short: (k: NfSnoozeKey, now: Date) => (k === 'later' ? t('data.notifications.shortLater') : k === 'tomorrow' ? t('data.notifications.shortTomorrow') : t('data.notifications.shortWeek', { day: nfSnoozeDays(now).week })),
    back: (k: NfSnoozeKey, now: Date) => (k === 'later' ? t('data.notifications.backLater') : k === 'tomorrow' ? t('data.notifications.backTomorrow') : t('data.notifications.backWeek', { day: nfSnoozeDays(now).week })),
  };
}

