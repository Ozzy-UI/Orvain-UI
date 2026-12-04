/** Shared test-case titles for packages/{react,vue}/src/__tests__/ModelTile.test.* (the AI model tile). */
export const modelTile = {
  name: 'ModelTile',
  decorative: 'is decorative by default: aria-hidden, no role, no name',
  labelled: 'with a label it is an image named by that label',
  provider: 'a provider model draws its logo on the logo set tile, filling the box',
  auto: 'auto draws the wand on the brand flat IconTile, filling the box',
  sizes: 'defaults to lg; xs, sm, md and lg add their size class',
  passThrough: 'keeps the class and attributes it is given',
  axe: 'has no axe violations',
} as const;
