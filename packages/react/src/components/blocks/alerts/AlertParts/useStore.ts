import { useSyncExternalStore } from 'react';
import type { AlertStore } from '@orvain/utils';

/** Reads the snapshot of a block machine; the view re-renders when it changes. */
export function useStore<S>(store: AlertStore<S>): S {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
