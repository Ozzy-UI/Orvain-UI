/**
 * One height scale for the text fields (Input, SearchField, BareInput,
 * FieldTrigger), named by Figma's pixel numbers. The older names keep working
 * as deprecated aliases that draw exactly what they drew before.
 */
export type FieldHeight = 32 | 36 | 40 | 44 | 48 | 60;

/** The six heights, smallest first. */
export const fieldHeights: readonly FieldHeight[] = [32, 36, 40, 44, 48, 60];

/** The height every text field draws when no `size` is given. */
export const defaultFieldHeight = 44 as const;

/**
 * Which size rules a text field takes. `compact` is the 36/40/44/48 family
 * (the look the blocks draw); `xs` is 32; `md` is Figma's 60. The old name
 * `sm` draws the plain 40.
 */
export type FieldSizeClass = 'xs' | 'md' | 36 | 40 | 44 | 48;

/**
 * Resolves a text field's `size` (a {@link FieldHeight} or a deprecated name)
 * and its deprecated `fieldSize` to one rule set. `fieldSize` wins when both
 * are set, as its rules did.
 */
export function resolveFieldSize(
  size: FieldHeight | 'xs' | 'sm' | 'md' | undefined,
  fieldSize?: 36 | 40 | 44 | 48,
): FieldSizeClass {
  if (fieldSize) return fieldSize;
  if (size === 32 || size === 'xs') return 'xs';
  if (size == null) return defaultFieldHeight;
  if (size === 60 || size === 'md') return 'md';
  if (size === 'sm') return 40;
  return size;
}

/** The pixel height a resolved size rule draws (`xs` 32, `md` 60). */
export function fieldHeightOf(rule: FieldSizeClass): FieldHeight {
  if (rule === 'xs') return 32;
  if (rule === 'md') return 60;
  return rule;
}
