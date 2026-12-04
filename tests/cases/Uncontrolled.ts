/** Shared test-case titles for packages/{react,vue}/src/__tests__/Uncontrolled.test.*:
 *  boolean props that switch a component to controlled mode only when set
 *  (Vue must declare them `undefined` by default, or an absent prop reads as `false`). */
export const uncontrolled = {
  name: 'Uncontrolled boolean props',
  checkboxLabel: 'CheckboxWithLabel: defaultChecked sets the initial state',
  dropdown: 'Dropdown: opens on click without an open prop',
  autoCompleteItem: 'AutocompleteOption: no aria-selected unless selected is set',
} as const;
