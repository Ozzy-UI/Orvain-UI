/** Shared test-case titles for packages/{react,vue}/src/__tests__/FormsGH.test.* (UploadedFile, DropdownMenuItem). */
export const uploadedFile = {
  name: 'UploadedFile',
  sizeUnset: 'without size: no size class, no data-size (viewport sizing, unchanged default)',
  size: 'size lg / md / sm maps to the size class and data-size',
} as const;

export const dropdownItem = {
  name: 'DropdownMenuItem',
  noInfo: 'without showInfo: a single menuitemcheckbox button, no wrapper',
  info: 'showInfo: a named sibling menuitem inside a role="none" wrapper that stays enabled on a disabled row',
  infoCallback: 'activating the info button calls onInfo / emits info, not the row click',
  axe: 'has no axe violations inside a menu',
} as const;
