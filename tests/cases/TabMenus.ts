/** Shared test-case titles for packages/{react,vue}/src/__tests__/TabMenus.test.*
 *  (HorizontalTabItem, VerticalTabItem, VerticalTabMenu, StepIndicator). */
export const tabMenuItem = {
  name: 'HorizontalTabItem / VerticalTabItem',
  tab: 'defaults to role="tab" with aria-selected, reporting clicks',
  nav: 'nav or href switches to link semantics with aria-current="page"',
  disabledLink: 'a disabled link drops its href and sets aria-disabled',
} as const;

export const tabMenuVertical = {
  name: 'VerticalTabMenu',
  role: 'renders a vertical tablist named by its header with one tab selected',
  keyboard: 'ArrowDown / ArrowUp wrap and skip disabled tabs, Home / End jump; selection follows focus',
  click: 'clicking a tab selects it and reports its index',
  roving: 'only the selected tab is in the tab order',
  panels: 'with panels, each tab controls a tabpanel labelled by it; only the active panel is shown',
  nav: 'as="nav" renders a navigation landmark of links with aria-current on the active one',
} as const;

export const stepIndicator = {
  name: 'StepIndicator',
  list: 'renders a named ordered list; the active step is aria-current="step"',
  clickable: 'with a step handler each marker is a button named "<label>, step n of N" (plus completed / error)',
  dotSummary: 'non-interactive dots collapse to a named group announcing "Step n of N"',
  roving: 'clickable dots use a roving tab stop moved by the arrow keys, Home and End',
} as const;
