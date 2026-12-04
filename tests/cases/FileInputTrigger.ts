/** Shared test-case titles: packages/{react,vue}/src/__tests__/FileInputTrigger.test.* use these, so both read alike. */
export const fileInputTrigger = {
  name: 'FileInputTrigger',
  hidden: 'renders the trigger plus a hidden native file input that stays out of the tab order and the accessibility tree',
  attrs: 'passes accept, multiple, name and disabled to the native input',
  open: 'the trigger opens the file dialog through open() and the chosen files reach onFiles',
  keyboard: 'a library button as the trigger opens the dialog with Enter and Space',
  disabled: 'disabled blocks open and drops',
  drop: 'drop props take dropped files, filtered by accept and cut to one without multiple',
  axe: 'has no axe violations',
} as const;
