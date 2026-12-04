/** Shared test-case titles for packages/{react,vue}/src/__tests__/Pagination.test.* (PaginationGroup, PaginationItem). */
export const paginationGroup = {
  name: 'PaginationGroup',
  landmark: 'renders a navigation landmark named "Pagination" with named page buttons',
  current: 'the current page has aria-current="page"',
  click: 'clicking a page reports it and moves the current page',
  edges: 'first / previous are disabled on page 1; next / last on the last page',
  controlled: 'controlled: reports the next page but keeps the page prop',
  jump: 'type 02: the Page select jumps to the picked page',
  rows: 'type v2-01: a named group of pressed toggle buttons for rows per page',
} as const;

export const paginationItem = {
  name: 'PaginationItem',
  button: 'renders a button named by aria-label, aria-current when active, reporting clicks',
  disabled: 'disabled button cannot be activated',
  anchor: 'as="a" renders a link; disabled drops the href and sets aria-disabled',
} as const;

export const paginationNav = {
  name: 'Pagination',
  counter: 'variant="counter" says "n of total" from page, or "from–to of total" from range, with no controls',
  defaultNames: 'Previous / Next are named "Previous page" / "Next page" by default',
  customNames: 'custom previousLabel / nextLabel are also the buttons\' names (label in name)',
  itemAriaLabel: 'getItemAriaLabel still names Previous / Next when given',
} as const;

export const paginationPlain = {
  name: 'Pagination, plain',
  look: 'variant="plain" draws the trackless row; the default look keeps its own classes',
  focusableEnds: 'focusableEnds: a dead end stays focusable with aria-disabled and reports the press instead of moving',
  classicFocusableEnds: 'focusableEnds also works on the default look',
  window: 'the page window is seven slots, five when the box it sits in is 460px or narrower (and First / Last drop)',
  editable: 'ofTotal + editable: the current page is a field; Enter goes, out of range is marked invalid',
  goToPage: 'goToPage: "Go to page" field under the row reports its text and goes on Enter',
  range: 'hidePages + range + rowsPerPage: a table footer with the rows control, the range label and the ends',
  loadMore: 'loadMore: one "Load N more" button asks for the next page; Back to top once all are loaded',
  motion: 'glide draws the lens and rollDigits keeps the page numbers readable and named',
  jumpCell: 'PaginationJumpCell: a button with the value and a chevron; look picks the cell, field or capsule face; chevron={false} drops the chevron',
} as const;
