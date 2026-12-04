import { useEffect, useRef, useSyncExternalStore } from 'react';
import { NotificationsStore, type NfItem, type NfOptions, type NfState } from '@orvain/utils';

/**
 * Creates the inbox store once and follows its snapshots. The store holds the
 * state and the rules (read, archive, snooze, react, handle, arrivals); the
 * views only draw it. Internal to the notifications feed blocks.
 */
export function useNotifications(items: readonly NfItem[], opts: NfOptions): { store: NotificationsStore; state: NfState } {
  const ev = useRef(opts.onEvent);
  ev.current = opts.onEvent;
  const ref = useRef<NotificationsStore | null>(null);
  if (!ref.current) ref.current = new NotificationsStore(items, { ...opts, onEvent: (...a) => ev.current?.(...a) });
  const store = ref.current;
  useEffect(() => () => store.dispose(), [store]);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { store, state };
}
