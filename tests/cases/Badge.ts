/** Shared test-case titles for packages/{react,vue}/src/__tests__/Badge.test.* (Badge, Tag, Avatar). */
export const badge = {
  name: 'Badge',
  label: 'renders its label as text',
  variant: 'maps intent / appearance / pill / size to classes and data attributes',
  softXs: 'soft appearance at size xs maps to its classes and data attributes',
  size2xs: 'size 2xs maps to its class and data attribute, on a pill and with square corners',
  statusDot: 'statusDot draws a hidden 6px dot before the label and marks the root',
  statusDotColor: 'dotColor overrides the status dot colour; label-less and slot types draw no status dot',
  onPhoto: 'onPhoto appearance maps to its class and data attribute and keeps the label text',
  iconOnlyNamed: 'icon-only with aria-label is role="img" with that name',
  iconOnlyUnnamed: 'icon-only without a name is hidden from assistive tech',
  disabled: 'disabled intent marks the root aria-disabled; other intents do not',
  onDark: 'onDark appearance maps to its class and data attribute, with or without a status dot',
  count: 'count is the label; rollCount rolls it with one plain copy for screen readers',
  hideZero: 'hideZero closes the badge at zero and hides it from assistive tech, and opens it again',
  axe: 'has no axe violations',
} as const;

export const tag = {
  name: 'Tag',
  static: 'static tag is a span with its label (no button role)',
  dismiss: 'dismissible: × button named "Remove {label}" fires dismiss',
  dismissDisabled: 'disabled (soft and Box): × button is disabled',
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
