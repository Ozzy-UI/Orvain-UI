/** Shared test-case titles for packages/{react,vue}/src/__tests__/MediaTile.test.* (a pressable picture or mark with a caption). */
export const mediaTile = {
  name: 'MediaTile',
  element: 'renders a link with href, a button with onClick, a static tile otherwise',
  picture: 'draws the picture with the base Image in a frame and writes the ratio',
  mark: 'shows the media mark, the overlay over it at the chosen place, and frames the mark when asked',
  caption: 'shows kicker, name and meta, and the name names the button',
  variants: 'layout, align, surface, size and fill add their classes',
  states: 'selected sets aria-pressed, current aria-current, loading aria-busy',
  press: 'runs onClick on click, Enter and Space',
  disabled: 'a disabled tile cannot be pressed',
  passThrough: 'keeps the class and attributes it is given',
  axe: 'has no accessibility violations',
} as const;
