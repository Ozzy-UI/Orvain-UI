/** Shared test-case titles for packages/{react,vue}/src/__tests__/QuietDefaults.test.*:
 *  flat (no-shadow) options, one hover model, link-height parity and the new
 *  file types, field sizes and bar orientation. */

export const quietDefaults = {
  name: 'Quiet defaults',
  codeSnippetShadow: 'CodeSnippet shadow={false} adds the flat class (no Copy drops, no dot shadow)',
  avatarGroupShadow: 'AvatarGroup pill (and the deprecated CompactAvatarGroup) shadow={false} adds the flat class',
  tableToolbarShadow: 'TableToolbar shadow={false} renders its tabs without the shadowed face',
  cardHover: 'Card interactive hover has no lift and no box-shadow',
  buttonBoxSizing: 'FlatButton and SkeuomorphicButton use border-box, so a link is as tall as a button',
  tertiaryHover: 'neutral tertiary FlatButton keeps its label colour on hover; raised hovers 4% and presses 8%',
  fileTypes: 'FileTypeIcon draws WAV, M4A, MP4, SRT, CSV, JSON, SQL and PARQUET in their family hue with a matching glyph',
  inputSize: 'Input and TextInput size="sm" / "xs" set data-size and the size class; md sets neither',
  stackedBarOrientation: 'StackedBar orientation="horizontal" adds the horizontal class and data-orientation',
} as const;
