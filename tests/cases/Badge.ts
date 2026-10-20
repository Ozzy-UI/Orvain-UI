/** Shared test-case titles for packages/{react,vue}/src/__tests__/Badge.test.* (Badge, Tag, Avatar). */
export const badge = {
  name: 'Badge',
  label: 'renders its label as text',
  variant: 'maps intent / appearance / pill / size to classes and data attributes',
  softXs: 'soft appearance at size xs maps to its classes and data attributes',
  iconOnlyNamed: 'icon-only with aria-label is role="img" with that name',
  iconOnlyUnnamed: 'icon-only without a name is hidden from assistive tech',
  disabled: 'disabled intent marks the root aria-disabled; other intents do not',
  axe: 'has no axe violations',
} as const;

export const tag = {
  name: 'Tag',
  static: 'static tag is a span with its label (no button role)',
  dismiss: 'dismissible: × button named "Remove {label}" fires dismiss',
  dismissDisabled: 'disabled / read-only: × button is disabled',
  toggle: 'selectable: a button with aria-pressed that toggles via click and keyboard',
  toggleDisabled: 'disabled selectable tag does not toggle',
  axe: 'has no axe violations',
} as const;

export const avatar = {
  name: 'Avatar',
  named: 'name makes it role="img" with that name and an image alt',
  initials: 'text variant derives initials from the name',
  status: 'online / verified status is appended to the accessible name',
  size: 'size (px) sets data-size',
  axe: 'has no axe violations',
} as const;
