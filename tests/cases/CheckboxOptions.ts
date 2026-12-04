/** Shared test-case titles for packages/{react,vue}/src/__tests__/CheckboxOptions.test.* (Checkbox's code-only options). */
export const checkboxOptions = {
  name: 'Checkbox options',
  size18: 'size 18 sets data-size on the root and draws the 18px glyph',
  decorative: 'decorative renders only an aria-hidden mark (no input) with its state as data attributes',
  decorativeMixed: 'decorative indeterminate sets data-indeterminate and drops data-checked',
  decorative16: 'decorative without size draws the 16px mark (no data-size) inside a listbox option',
  readOnly: 'readOnly: aria-readonly, stays focusable, a click does not toggle',
  hitArea: 'hitArea large sets data-hit-area on the root',
  label: 'label wires a <label> that names and toggles the input',
  description: 'description is linked through aria-describedby, after any passed id',
  labelPlacement: 'labelPlacement start sets data-label-placement on the row',
  axe: 'options have no axe violations',
} as const;
