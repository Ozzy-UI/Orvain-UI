import type { InjectionKey, Ref } from 'vue';
import type { IconSource } from '@orvain/icons';

/** A `<SelectOption>` registered with an ancestor `<DropdownField>`. */
export interface SelectOptionEntry {
  value: string;
  label: string;
  disabled: boolean;
  /** Leading icon — mirrored into the trigger once selected (single-select). */
  icon?: IconSource;
  /** Inline grey sub-label — mirrored into the trigger once selected (single-select). */
  subLabel?: string;
}

/**
 * Provide/inject contract between `<DropdownField>` and its `<SelectOption>` /
 * `<SelectGroup>` slot content. `<SelectOption>` registers itself on mount
 * (order = template order) so `<DropdownField>` can drive keyboard navigation +
 * search filtering without re-parsing VNodes.
 */
export interface DropdownFieldContext {
  selectId: string;
  multiple: Ref<boolean>;
  selectedValues: Ref<string[]>;
  activeValue: Ref<string | undefined>;
  query: Ref<string>;
  searchable: Ref<boolean>;
  isVisible: (value: string, label: string) => boolean;
  select: (value: string, disabled: boolean) => void;
  setActive: (value: string) => void;
  register: (entry: SelectOptionEntry) => void;
  unregister: (value: string) => void;
}

export const DropdownFieldContextKey: InjectionKey<DropdownFieldContext> = Symbol('DropdownFieldContext');
