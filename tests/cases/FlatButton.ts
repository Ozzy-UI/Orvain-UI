/** Shared test-case titles: packages/{react,vue}/src/__tests__/FlatButton.test.* use these, so both read alike. */
export const flatButton = {
  name: 'FlatButton',
  role: 'renders a native type="button" named by its label',
  variant: 'maps variant / intent / pill / size to classes and data-size',
  iconOnly: 'iconOnly hides the label and uses it as the accessible name',
  click: 'click fires the click handler',
  keyboard: 'Enter and Space activate it from the keyboard',
  disabled: 'disabled blocks clicks (native disabled)',
  loading: 'loading sets aria-busy / aria-disabled, stays focusable and swallows clicks',
  elementRef: 'its ref (Vue: the instance $el) is the rendered <button> / <a>',
  axe: 'has no axe violations',
} as const;

export const linkButton = {
  name: 'LinkButton',
  asButton: 'without href renders a type="button"',
  asLink: 'with href renders a real link',
  click: 'click fires the click handler',
  disabledButton: 'disabled button: aria-disabled, out of tab order, click blocked',
  disabledLink: 'disabled link: drops href, keeps role="link", click blocked',
  intent: 'maps intent / defaultUnderline to classes',
  elementRef: 'its ref (Vue: the instance $el) is the rendered <button> / <a>',
  axe: 'has no axe violations',
} as const;

export const closeButton = {
  name: 'CloseButton',
  elementRef: 'its ref (Vue: the exposed el) is the × <button>, so overlays can move focus to it',
} as const;
