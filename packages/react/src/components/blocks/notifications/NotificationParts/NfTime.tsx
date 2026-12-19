import { enDataLists, enDataNotifications, feedClock, formatAbsoluteTime, nfMinutes, nfSameDay, timeAgo } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface NfTimeProps {
  at: Date;
  now: Date;
  /** Relative times only (the sorted inbox). */
  rel: boolean;
  id?: string;
}

/** The time of a row: relative today (or always, in `rel`), the clock on earlier days; the full date comes from FeedRow's own time tooltip (`timeFull`). Internal to the notifications blocks. */
export function NfTime({ at, now, rel, id }: NfTimeProps) {
  const t = useMessages(enDataLists, enDataNotifications);
  const text = (() => {
    if (!rel && !nfSameDay(at, now)) return feedClock(at);
    if (rel && !nfSameDay(at, now) && nfMinutes(at, now) < 2880) return t('data.lists.timeYesterday');
    if (nfMinutes(at, now) < 1) return t('data.notifications.timeNow');
    const a = timeAgo(at, now);
    return a.unit === 'yesterday' ? t('data.lists.timeYesterday') : t(a.unit === 'minutes' ? 'data.lists.timeMinutes' : a.unit === 'hours' ? 'data.lists.timeHours' : 'data.lists.timeDays', { count: a.count });
  })();
  const abs = formatAbsoluteTime(at);
  return (
    <span id={id}>
      <span aria-hidden="true">{text}</span>
      <VisuallyHidden>{abs}</VisuallyHidden>
    </span>
  );
}
