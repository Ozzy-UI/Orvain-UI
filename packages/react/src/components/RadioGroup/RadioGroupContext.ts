import { createContext, useContext } from 'react';

/** Shared state a `<RadioGroup>` hands to every `<Radio>` / `<RadioCard>` inside it. */
export interface RadioGroupContextValue {
  /** Native `name` shared by every radio in the group (one Tab stop, arrow keys). */
  name: string;
  /** Currently selected value, or `undefined` when nothing is selected. */
  value: string | undefined;
  /** Select `value` (called from the radio's native change event). */
  select: (value: string) => void;
  /** Group-level disabled — also applied natively by the `<fieldset disabled>`. */
  disabled: boolean;
  /** Group-level read-only: every radio stays focusable but none can be selected. */
  readOnly?: boolean;
  /** Group-level error: every radio draws the error ring and sets `aria-invalid`. */
  invalid?: boolean;
  /** Group-level required: every radio carries native `required`. */
  required?: boolean;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export const useRadioGroup = (): RadioGroupContextValue | null => useContext(RadioGroupContext);
