import { useSyncExternalStore } from 'react';
import type { ProgressStore } from '@orvain/utils';

/** Reads a progress store (the state of a block that has timers) and re-renders when it changes. */
export function useProgressStore<S>(store: ProgressStore<S>): S {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
