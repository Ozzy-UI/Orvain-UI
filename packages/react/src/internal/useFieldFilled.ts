import { useState, type FormEvent } from 'react';

/**
 * Tracks whether a field's input holds text, for actions that stay disabled
 * until the field is filled (orvain.dev Verify / Save / Check buttons).
 * Controlled inputs follow `value`; uncontrolled ones start from
 * `defaultValue` and follow the input events.
 */
export function useFieldFilled(value: unknown, defaultValue: unknown) {
  const [own, setOwn] = useState(() => defaultValue != null && String(defaultValue) !== '');
  const filled = value !== undefined ? value != null && String(value) !== '' : own;
  const track = (event: FormEvent<HTMLInputElement>) => setOwn(event.currentTarget.value !== '');
  return { filled, track };
}
