/** Shared test-case titles for packages/{react,vue}/src/__tests__/ColorSwatchGroup.test.* (the row or grid of colour swatch radios). */
export const colorSwatchGroup = {
  name: 'ColorSwatchGroup',
  roleName: 'renders a radiogroup named by its aria-label, as one row that wraps',
  grid: 'columns makes a grid with that many columns; gap adds its class',
  bare: 'bare keeps the role and the keys but adds no layout class',
  arrows: 'Left and Right move focus by one swatch and report the new place; the ends go round',
  noWrap: 'wrap off stops at the ends',
  lines: 'with columns, Up and Down move by one line; Home and End jump to the ends',
  ownKey: 'a key the own keydown handler already took is left alone',
  axe: 'has no axe violations',
} as const;
