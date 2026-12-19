/** Shared test-case titles for packages/{react,vue}/src/__tests__/ButtonGroup.test.* */
export const buttonGroup = {
  name: 'ButtonGroup',
  named: 'is a named group of plain buttons, bordered with dividers by default',
  single: 'single selection: the chosen cell is pressed and pressing another reports it',
  multi: 'multi selection: pressing a cell adds it, pressing it again takes it out',
  none: 'no selection: cells are actions without aria-pressed and report the press',
  popup: 'an item with haspopup names its popup kind, reports expanded and tags the cell with its value',
  menu: 'a menu item carries aria-haspopup and is expanded while its menu is open',
  disabled: 'a disabled item is aria-disabled and its press is swallowed',
  tray: 'tray look, tone, size and corners land on the group',
  joinedBrand: 'a joined tray with brand toggles: classes on the group, description on the cell',
  separated: 'separated look: its own class, no dividers, and a tick in each toggle cell',
  ownDividers: 'own buttons keep their look and get a divider between each pair',
} as const;
