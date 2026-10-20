/** Shared test-case titles for packages/{react,vue}/src/__tests__/Breadcrumbs.test.* (Breadcrumbs, BreadcrumbItem). */
export const breadcrumbs = {
  name: 'Breadcrumbs',
  landmark: 'renders a navigation landmark named "Breadcrumb" with an ordered list of links',
  current: 'the last crumb is the current page (aria-current="page") and not a link',
  collapse: 'maxItems collapses the middle into a "Show all breadcrumbs" button',
  expand: 'expanding restores every crumb and moves focus to the first revealed link',
  menu: 'a current crumb with a dropdown is a menu button: ArrowDown opens, arrows move, Escape closes and returns focus',
  axe: 'has no axe violations',
} as const;

export const breadcrumbItem = {
  name: 'BreadcrumbItem',
  link: 'as="a" renders a link with its href',
  button: 'defaults to a type="button" that reports clicks',
  active: 'active marks it aria-current="page"',
} as const;
