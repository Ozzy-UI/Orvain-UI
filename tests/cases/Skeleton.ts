/** Shared test-case titles for packages/{react,vue}/src/__tests__/Skeleton.test.*
 *  (Skeleton shape options and the placeholders built on it). */
export const skeleton = {
  name: 'Skeleton',
  textLines: 'shape="text" draws one bar per line, the last of several shorter',
  sizing: 'width, height and radius become the shape\'s size and corners (px numbers or CSS lengths)',
  bareShapes: 'shape="circle" and shape="rect" are one bare shape that takes the place of the intent layout',
  intentLines: 'intent="text" takes lines and height too; the other intents keep their Figma layout',
  loadingPresets: 'LoadingState presets are drawn from Skeleton layouts',
} as const;
