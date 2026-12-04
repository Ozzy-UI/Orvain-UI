import { timeAgo, type OrvainTranslate } from '@orvain/utils';

/** The relative time of an event ("4 min", "Yesterday"). */
export function relativeTime(t: OrvainTranslate, at: Date, now: Date): string {
  const ago = timeAgo(at, now);
  return ago.unit === 'yesterday' ? t('data.lists.timeYesterday') : t(ago.unit === 'minutes' ? 'data.lists.timeMinutes' : ago.unit === 'hours' ? 'data.lists.timeHours' : 'data.lists.timeDays', { count: ago.count });
}
