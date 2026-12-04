import { onBeforeUnmount } from 'vue';
import { NotificationsStore, type NfItem, type NfOptions } from '@orvain/utils';
import { useStore } from '../../textareas/TextAreaParts';

/**
 * Creates the inbox store once and follows its snapshots. The store holds the
 * state and the rules (read, archive, snooze, react, handle, arrivals); the
 * views only draw it. Internal to the notifications feed blocks.
 */
export function useNotifications(items: readonly NfItem[], opts: NfOptions) {
  const store = new NotificationsStore(items, opts);
  const state = useStore(store);
  onBeforeUnmount(() => store.dispose());
  return { store, state };
}
