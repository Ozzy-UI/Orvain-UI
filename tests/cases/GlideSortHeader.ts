/** Shared test-case titles for the opt-in gliding highlight and the table sort header
 *  (packages/{react,vue}/src/__tests__/GlideSortHeader.test.*, packages/utils/src/glideHighlight.test.ts). */
export const glide = {
  name: 'glide (gliding highlight)',
  off: 'is off by default: no layer, no host class',
  dropdown: 'Dropdown glide puts one aria-hidden layer first in the menu',
  tabs: 'HorizontalTabMenu glide adds the layer to the tablist; vertical tabs too, but not as="nav"',
  imageCards: 'glide does nothing on the imageCard appearance',
  keys: 'keyboard focus still lands on the rows and the menu keys still work with the layer there',
} as const;

export const glideCore = {
  name: 'attachGlideHighlight',
  hover: 'moves the layer to the hovered row, with its box and radius',
  focus: 'moves to the focused row and hides when focus leaves',
  rest: 'rests on the selected row and returns to it when the pointer leaves',
  skip: 'never sits behind a skipped (selected vertical) row',
  disabled: 'ignores disabled rows',
  jump: 'jumps without travelling on first show and under reduced motion',
  cleanup: 'removes its listeners and the layer state on cleanup',
} as const;

export const sortHeader = {
  name: 'TableSortHeader',
  th: 'is a th scope=col inside a table row and a columnheader div elsewhere',
  sortable: 'with sort it holds a button named by the label and sets aria-sort; without sort it is a plain label',
  states: 'none, ascending and descending map to aria-sort, data-sort and the sorted class',
  keys: 'Enter and Space on the button call onSort, as a click does',
  align: 'align end sets data-align',
  name2: 'buttonLabel names the button when the label is not text',
  axe: 'has no axe violations inside a table',
} as const;
