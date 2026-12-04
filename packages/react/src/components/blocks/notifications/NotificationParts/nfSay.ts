import { enDataNotifications, type NfState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/** What the live region says. */
export function useSayText(state: NfState): string {
  const t = useMessages(enDataNotifications);
  const { kind, arg } = state.say;
  if (!kind) return '';
  const key = `data.notifications.say${kind[0]?.toUpperCase()}${kind.slice(1)}` as const;
  const name = ['heart', 'grin', 'smile'].includes(arg) ? t(`data.notifications.${arg === 'heart' ? 'rxLove' : arg === 'grin' ? 'rxHaha' : 'rxNice'}`).toLowerCase() : arg;
  try {
    return t(key as 'data.notifications.sayOpened', { name, count: Number(arg) || 0 });
  } catch {
    return '';
  }
}

