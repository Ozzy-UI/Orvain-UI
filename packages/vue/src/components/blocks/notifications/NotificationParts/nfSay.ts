import { computed, type Ref } from 'vue';
import { enDataNotifications, type NfState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';

/** What the live region says. */
export function useSayText(state: Readonly<Ref<NfState>>) {
  const t = useMessages(enDataNotifications);
  return computed(() => {
    const { kind, arg } = state.value.say;
    if (!kind) return '';
    const key = `data.notifications.say${kind[0]?.toUpperCase()}${kind.slice(1)}` as 'data.notifications.sayOpened';
    const name = ['heart', 'grin', 'smile'].includes(arg) ? t(`data.notifications.${arg === 'heart' ? 'rxLove' : arg === 'grin' ? 'rxHaha' : 'rxNice'}`).toLowerCase() : arg;
    try {
      return t(key, { name, count: Number(arg) || 0 });
    } catch {
      return '';
    }
  });
}
