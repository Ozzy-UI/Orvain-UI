/** Shared test-case titles for packages/{react,vue}/src/__tests__/BehaviourHooks.test.*:
 *  the internal behaviour hooks (React) and composables (Vue) with one contract. */
export const controllable = {
  name: 'useControllableState',
  uncontrolled: 'uncontrolled: starts at defaultValue, the setter stores and reports',
  lazyDefault: 'uncontrolled: a function defaultValue is called once',
  controlled: 'controlled: the setter reports, the value follows the prop',
  noop: 'an update to the same value does not report',
  updater: 'updaters see the latest value, also chained in one event',
  rejected: 'controlled: a change the parent rejected reports again next time',
  warnSwitch: 'warns when switching between controlled and uncontrolled',
  warnProd: 'does not warn in production builds',
} as const;

export const dismiss = {
  name: 'useDismiss',
  outside: 'a press outside dismisses with reason "outside"',
  inside: 'a press inside the surface, trigger or a portalled part does not dismiss',
  shadow: 'a press inside a shadow root of an ignored host counts as inside',
  escapeTop: 'Escape dismisses only the topmost open surface',
  escapeHandled: 'Escape already handled by the focused control is left alone',
  nested: 'a press inside a nested surface does not dismiss its parent',
  focusOut: 'focus moving outside dismisses only with focusOut',
  optOut: 'outsidePress and escapeKey can be turned off',
  closed: 'nothing is dismissed while closed or after unmount',
  presence: 'composes with usePresence: the dismissed surface unmounts',
  safe: 'removing a layer twice and registering without a document are safe',
} as const;

export const listNavigation = {
  name: 'useListNavigation',
  vertical: 'vertical: ArrowDown / ArrowUp move and wrap',
  noLoop: 'loop false: the ends hold',
  disabled: 'disabled items are skipped, Home / End reach the first / last enabled',
  horizontal: 'horizontal: Left / Right move (swapped in RTL), Up / Down are ignored',
  both: 'both: all four arrows move',
  typeahead: 'typeahead: prefix match, a repeated letter cycles, Space continues a search',
  noTypeahead: 'without getLabel or with a modifier, keys are not handled',
  roving: 'roving: one Tab stop, arrows move DOM focus, focus moves the active item',
  activedescendant: 'activedescendant: focus stays, aria-activedescendant names the active item',
  controlled: 'controlled activeIndex reports through onActiveIndexChange',
  stale: 'a stale index resolves to none, or to the first enabled item with fallbackToFirst',
  empty: 'an empty list handles no keys; move() and homeEnd false',
  keyMap: 'keyToMove maps every arrow for each orientation',
} as const;

export const calendarUtils = {
  name: '@orvain/utils calendar helpers',
  months: 'shiftMonth, daysInMonth and addMonthsClamped',
  days: 'dayStamp, isBeforeDay, isDayOutOfRange and clampDay ignore the time of day',
  grid: 'monthGridCells flags leading / trailing days; fixedWeeks gives 6 weeks',
  labels: 'formatMonthLabel, formatShortDate and formatDateRange',
} as const;
