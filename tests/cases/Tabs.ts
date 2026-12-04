/** Shared test-case titles for packages/{react,vue}/src/__tests__/Tabs.test.* (TabMenu, SegmentedControl, Pagination). */
export const tabMenu = {
  name: 'TabMenu',
  role: 'renders a named tablist with one selected tab and a roving tabindex',
  click: 'clicking a tab selects it and reports the index',
  arrows: 'automatic: ArrowRight / ArrowLeft / Home / End move focus and selection, skipping disabled tabs',
  manual: 'manual: arrows move focus only; Enter selects',
  panel: 'with panels: tabs control their tabpanel, only the active one is shown',
  controlled: 'controlled: the value prop drives the selected tab',
  axe: 'has no axe violations',
} as const;

export const imageTabs = {
  name: 'TabMenu appearance="imageCard"',
  role: 'draws photo cards as tabs named by their label (the pill is hidden), one selected, one tab stop',
  keyboard: 'automatic activation: arrows, Home and End move and select, wrapping and skipping disabled cards; Tab leaves the list',
  columns: 'the selected card is 2.6fr wide and the others 1fr; imageSize and state map to classes',
  panel: 'with panels, each card controls a tabpanel labelled by it',
  disabled: 'a disabled card cannot be chosen',
  line: 'the default appearance is still the underlined tab strip',
  axe: 'has no axe violations',
} as const;

export const segmented = {
  name: 'SegmentedControl (segmented control)',
  role: 'renders a named radiogroup with one checked radio',
  click: 'clicking an option checks it and reports the value',
  arrows: 'arrow keys move the checked option and focus',
  disabled: 'a disabled option cannot be chosen',
  controlled: 'controlled: the value prop drives the checked option; a click only reports',
  tabs: 'tabs: renders a tablist whose selected tab controls its panel',
  axe: 'has no axe violations',
} as const;

export const pagination = {
  name: 'Pagination',
  role: 'renders a named navigation with the current page marked aria-current="page"',
  click: 'clicking a page or Next / Previous reports the new page',
  bounds: 'Previous is disabled on the first page and Next on the last',
  ellipsis: 'long ranges collapse into a hidden ellipsis',
  links: 'with getItemHref, items are links',
  axe: 'has no axe violations',
} as const;
