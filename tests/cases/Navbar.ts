/** Shared test-case titles for packages/{react,vue}/src/__tests__/Navbar.test.*:
 *  the Marketing / Compact navbar behaviour (menu sheet, mega disclosure, hover intent). */
export const navbar = {
  name: 'Navbar',
  logoLink: 'logoHref turns the logo into a "<brand> home" link; secondary items carry the secondary class',
  sheetToggle: 'The menu button opens the sheet, relabels itself "Close menu", and Escape closes it and refocuses the button',
  sheetGroup: 'A menu item in the sheet is a disclosure that reveals its links',
  megaClick: 'A mega trigger toggles its panel on click; Escape closes it and returns focus to the trigger',
  hoverIntent: 'Hover opens a panel only after 120ms and closes it 300ms after the pointer leaves',
  asideMeta: 'A sub-list aside row shows its description as a second line inside the row link',
} as const;
