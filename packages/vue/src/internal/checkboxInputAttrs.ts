import type { ComputedRef, InjectionKey } from 'vue';

/**
 * Attrs a wrapper (CheckboxCard) hands to the `<input>` of the Checkbox it
 * renders, as React's `{...rest}` lands on the input. A plain Checkbox keeps
 * its own fallthrough attrs on its root (blocks read `data-*` there).
 */
export const checkboxInputAttrsKey: InjectionKey<ComputedRef<Record<string, unknown>>> =
  Symbol('orvain-checkbox-input-attrs');
