/** Shared test-case titles for packages/{react,vue}/src/__tests__/OtpInput.test.*. */
export const otpInput = {
  name: 'OtpInput',
  role: 'renders a named group of `length` cells labelled "Character n of N"',
  typing: 'typing fills a cell and moves focus to the next; complete fires once when all cells are filled',
  numeric: 'numeric mode ignores letters; alphanumeric mode upper-cases them',
  backspace: 'Backspace clears the cell, or the previous one when empty, and moves back',
  arrows: 'ArrowLeft / ArrowRight / Home / End move between cells',
  paste: 'pasting a full code fills every cell',
  defaultValue: 'uncontrolled: defaultValue / initial model fills the cells',
  error: 'error marks cells invalid and announces the error message as an alert',
  disabled: 'disabled: every cell is disabled',
  readOnly: 'read-only: Backspace does not clear a cell',
  axe: 'has no axe violations',
} as const;
