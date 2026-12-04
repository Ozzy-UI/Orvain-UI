import { onScopeDispose, shallowRef, type ShallowRef } from 'vue';
import type { ProgressStore } from '@orvain/utils';

/** Reads a progress store (the state of a block that has timers) as a ref that follows it. */
export function useProgressStore<S>(store: ProgressStore<S>): Readonly<ShallowRef<S>> {
  const state = shallowRef(store.get()) as ShallowRef<S>;
  const off = store.subscribe(() => {
    state.value = store.get();
  });
  onScopeDispose(off);
  return state;
}
