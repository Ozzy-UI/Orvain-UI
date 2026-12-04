/** Shared test-case titles for packages/{react,vue}/src/__tests__/FileTile.test.* (one attachment as a tile or a row). */
export const fileTile = {
  name: 'FileTile',
  staticTile: 'renders a static span with the file-type icon, the name and the second line',
  iconFromName: 'picks the file-type icon from the name when no type is given',
  picture: 'shows the picture instead of the file-type icon',
  layouts: 'row adds the row class, and the light surface only applies to a tile',
  button: 'onClick renders a button named after the file, pressed by click, Enter and Space',
  link: 'href renders a link, and selected marks it as the current one',
  selected: 'selected adds the class and aria-pressed on a button',
  tick: 'tick keeps a slot, draws the tick when true and is the pressed state of a button',
  tickLabel: 'tickLabel names the tick on a static row',
  trailing: 'renders trailing content after the text',
  disabled: 'disabled blocks the press on a button and on a link',
  passThrough: 'keeps the class and attributes it is given',
  axe: 'has no axe violations as a tile, a toggle row and a link',
} as const;
