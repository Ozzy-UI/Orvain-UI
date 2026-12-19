import { timeAgo, type OrvainTranslate } from '@orvain/utils';

/** The relative time of an event ("now", "4 min", "Yesterday"). */
export function relativeTime(t: OrvainTranslate, at: Date, now: Date): string {
  const ago = timeAgo(at, now);
  if (ago.unit === 'minutes' && ago.count === 0) return t('data.activityFeed.fdNow');
  return ago.unit === 'yesterday' ? t('data.lists.timeYesterday') : t(ago.unit === 'minutes' ? 'data.lists.timeMinutes' : ago.unit === 'hours' ? 'data.lists.timeHours' : 'data.lists.timeDays', { count: ago.count });
}
