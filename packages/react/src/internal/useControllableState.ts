import { useCallback, useEffect, useRef, useState } from 'react';

export type SetStateAction<T> = T | ((prev: T) => T);

export interface UseControllableStateOptions<T> {
  /** Controlled value. `undefined` means the component owns the state. */
  value?: T | undefined;
  /** Initial value while uncontrolled (read once, like React's `defaultValue`). */
  defaultValue: T | (() => T);
  /** Called with the next value whenever it changes, controlled or not. */
  onChange?: ((value: T) => void) | undefined;
  /** Component and prop name for the dev warning, e.g. `'Select value'`. */
  name?: string | undefined;
}

/**
 * State that a parent may control (`value` + `onChange`) or leave to the
 * component (`defaultValue`).
 *
 * The setter accepts a value or an updater, skips no-op updates (`Object.is`)
 * and always calls `onChange`; in controlled mode it never stores the value,
 * so the parent's next `value` is the only source of truth. Switching between
 * controlled and uncontrolled after mount warns in development, as React does
 * for native inputs.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
  name = 'component',
}: UseControllableStateOptions<T>): [T, (next: SetStateAction<T>) => void, boolean] {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<T>(defaultValue);
  const current = isControlled ? value : internal;

  const latest = useRef(current);
  latest.current = current;
  // Updaters chained in one event see each other's result, as React's own
  // setState does; cleared after this tick, when props are authoritative again.
  const pending = useRef<{ value: T } | null>(null);
  const latestOnChange = useRef(onChange);
  latestOnChange.current = onChange;
  const controlledRef = useRef(isControlled);
  controlledRef.current = isControlled;

  const wasControlled = useRef(isControlled);
  useEffect(() => {
    if (wasControlled.current === isControlled) return;
    if (import.meta.env?.DEV) {
      const from = wasControlled.current ? 'controlled' : 'uncontrolled';
      const to = isControlled ? 'controlled' : 'uncontrolled';
      console.warn(
        `[${name}] switched from ${from} to ${to}. Decide between a controlled value ` +
          '(always pass a value, never undefined) and an uncontrolled default for the lifetime of the component.',
      );
    }
    wasControlled.current = isControlled;
  }, [isControlled, name]);

  const setValue = useCallback((next: SetStateAction<T>) => {
    const prev = pending.current ? pending.current.value : latest.current;
    const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
    if (Object.is(resolved, prev)) return;
    if (!pending.current) queueMicrotask(() => (pending.current = null));
    pending.current = { value: resolved };
    if (!controlledRef.current) setInternal(resolved);
    latestOnChange.current?.(resolved);
  }, []);

  return [current, setValue, isControlled];
}
