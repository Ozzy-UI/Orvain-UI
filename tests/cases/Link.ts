/** Shared test-case titles: packages/{react,vue}/src/__tests__/Link.test.* use these, so both read alike. */
export const link = {
  name: 'Link',
  inlineDefault: 'defaults to the inline preset: size 13, the ink tone, no icons, underline always on',
  standaloneDefault: 'the standalone preset is the link box: muted tone, a chevron either side, underline on hover',
  anchor: 'renders a real link with an href and a native type="button" without one',
  tones: 'maps each tone onto the preset it is drawn in (inverse and the status tones)',
  underline: 'underline="always" on standalone draws the underline and its hover surface; "hover" inline hides it until hover; "dotted" inline dots it',
  icons: 'leadingIcon and trailingIcon take a named icon or an element of your own, in either preset',
  expanded: 'expanded makes a disclosure: aria-expanded, a turning chevron after the words, no leading chevron and a hover wash on standalone; without it nothing changes',
  sizes: 'size sets the type size in both presets (standalone adds no class at its own 16)',
  external: 'external opens a new tab safely and says so to screen readers, in either preset',
  disabled: 'disabled drops the href, sets aria-disabled, leaves the tab order and blocks the click',
  wrappers: 'the deprecated LinkButton draws exactly what Link draws',
  axe: 'has no axe violations',
} as const;
