import type { IconDefinition } from './types';

/** True for an icon definition (`iconChevronDown`), false for names, elements and other values. */
export function isIconDefinition(value: unknown): value is IconDefinition {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as IconDefinition).viewBox === 'string' &&
    typeof (value as IconDefinition).body === 'string'
  );
}

/** The icon's registry name, for a name or a definition (`iconNameOf(iconChevronDown) === 'chevron-down'`). */
export function iconNameOf(icon: string | IconDefinition | null | undefined): string | undefined {
  if (icon == null) return undefined;
  return typeof icon === 'string' ? icon : icon.name;
}
