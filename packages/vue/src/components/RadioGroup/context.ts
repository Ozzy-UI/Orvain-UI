import type { InjectionKey, Ref } from 'vue';

/** Shared state a `<RadioGroup>` hands to every `<Radio>` / `<RadioCard>` inside it. */
export interface RadioGroupContext {
  /** Native `name` shared by every radio in the group (one Tab stop, arrow keys). */
  name: Readonly<Ref<string>>;
  /** Currently selected value, or `undefined` when nothing is selected. */
  value: Readonly<Ref<string | undefined>>;
  /** Group-level disabled — also applied natively by the `<fieldset disabled>`. */
  disabled: Readonly<Ref<boolean>>;
  /** Group-level read-only: every radio stays focusable but none can be selected. */
  readOnly?: Readonly<Ref<boolean>>;
  /** Group-level error: every radio draws the error ring and sets `aria-invalid`. */
  invalid?: Readonly<Ref<boolean>>;
  /** Group-level required: every radio carries native `required`. */
  required?: Readonly<Ref<boolean>>;
  /** Select `value` (called from the radio's native change event). */
  select: (value: string) => void;
}

export const RADIO_GROUP_KEY: InjectionKey<RadioGroupContext> = Symbol('OrvainRadioGroup');
