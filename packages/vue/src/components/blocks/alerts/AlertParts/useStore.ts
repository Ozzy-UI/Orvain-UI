import { onScopeDispose, shallowRef, type ShallowRef } from 'vue';
import type { AlertStore } from '@orvain/utils';

/** Reads the snapshot of a block machine; the view updates when it changes. */
export function useStore<S>(store: AlertStore<S>): Readonly<ShallowRef<S>> {
  const snap = shallowRef(store.getSnapshot()) as ShallowRef<S>;
  const stop = store.subscribe(() => {
    snap.value = store.getSnapshot();
  });
  onScopeDispose(stop);
  return snap;
}
