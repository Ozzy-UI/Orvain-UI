import { createContext, useContext } from 'react';

/** Shared state a `<RadioGroup>` hands to every `<Radio>` / `<RadioLabel>` inside it. */
export interface RadioGroupContextValue {
  /** Native `name` shared by every radio in the group (one Tab stop, arrow keys). */
  name: string;
  /** Currently selected value, or `undefined` when nothing is selected. */
  value: string | undefined;
  /** Select `value` (called from the radio's native change event). */
  select: (value: string) => void;
  /** Group-level disabled — also applied natively by the `<fieldset disabled>`. */
  disabled: boolean;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export const useRadioGroup = (): RadioGroupContextValue | null => useContext(RadioGroupContext);
