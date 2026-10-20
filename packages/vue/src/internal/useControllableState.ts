import { computed, shallowRef, watch, type ComputedRef, type WritableComputedRef } from 'vue';

export type SetStateAction<T> = T | ((prev: T) => T);

export interface UseControllableStateOptions<T> {
  /** Controlled value, usually `() => props.modelValue`. `undefined` means the component owns the state. */
  value: () => T | undefined;
  /** Initial value while uncontrolled (read once). */
  defaultValue: T | (() => T);
  /** Called with the next value whenever it changes, usually `(v) => emit('update:modelValue', v)`. */
  onChange?: ((value: T) => void) | undefined;
  /** Component and prop name for the dev warning, e.g. `'Select modelValue'`. */
  name?: string | undefined;
}

/**
 * State that a parent may control (`v-model` / `:modelValue`) or leave to the
 * component (`defaultValue`). Same contract as the React hook.
 *
 * The setter accepts a value or an updater, skips no-op updates (`Object.is`)
 * and always calls `onChange`; in controlled mode it never stores the value,
 * so the parent's next prop is the only source of truth. Switching between
 * controlled and uncontrolled after mount warns in development.
 *
 * Declare a boolean prop with `default: undefined`, or Vue reads an absent
 * prop as `false` and the component is always controlled.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
  name = 'component',
}: UseControllableStateOptions<T>): [WritableComputedRef<T>, (next: SetStateAction<T>) => void, ComputedRef<boolean>] {
  const isControlled = computed(() => value() !== undefined);
  const internal = shallowRef<T>(
    typeof defaultValue === 'function' ? (defaultValue as () => T)() : defaultValue,
  );
  // Updaters chained before the parent re-renders see each other's result,
  // as in React; cleared after this tick, when the prop is authoritative again.
  let pending: { value: T } | null = null;
  const read = (): T => (pending ? pending.value : current.value);

  watch(isControlled, (now, was) => {
    if (!import.meta.env?.DEV) return;
    const from = was ? 'controlled' : 'uncontrolled';
    const to = now ? 'controlled' : 'uncontrolled';
    console.warn(
      `[${name}] switched from ${from} to ${to}. Decide between a controlled value ` +
        '(always bind a value, never undefined) and an uncontrolled default for the lifetime of the component.',
    );
  });

  const setValue = (next: SetStateAction<T>) => {
    const prev = read();
    const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
    if (Object.is(resolved, prev)) return;
    if (!pending) queueMicrotask(() => (pending = null));
    pending = { value: resolved };
    if (!isControlled.value) internal.value = resolved;
    onChange?.(resolved);
  };

  const current = computed<T>({
    get: () => (isControlled.value ? (value() as T) : internal.value),
    set: setValue,
  });

  return [current, setValue, isControlled];
}
