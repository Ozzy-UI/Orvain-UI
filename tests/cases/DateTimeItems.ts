/** Shared test-case titles for packages/{react,vue}/src/__tests__/DateTimeItems.test.*
 *  (TimeSlotField, DayChip, DayTile, QuickRangeOption, MonthSwitcher, TimeWheelMarker, RangeTimePicker). */
export const alarmPickerItem = {
  name: 'TimeSlotField',
  button: 'is a button named by its label and time that reports clicks',
  active: 'active state is pressed; disabled state disables the button',
} as const;

export const datePickerItem = {
  name: 'DayChip',
  button: 'is a toggle button showing weekday and date, pressed when active',
  click: 'reports clicks unless disabled',
} as const;

export const dayLabel = {
  name: 'DayTile',
  today: 'today type marks the button aria-current="date"',
  state: 'active state is pressed; disabled state disables the button',
  notification: 'the notification badge is part of the name ("Has notifications")',
  click: 'reports clicks',
} as const;

export const periodRange = {
  name: 'QuickRangeOption',
  button: 'is a type="button" with its label, reporting clicks',
  pressed: 'active states are pressed, default is not; disabled state disables it',
} as const;

export const dateSelector = {
  name: 'MonthSwitcher',
  label: 'shows its label with no nav buttons by default',
  nav: 'Previous / Next buttons are named and report clicks',
  disabled: 'previousDisabled / nextDisabled disable each button',
} as const;

export const timeStringItem = {
  name: 'TimeWheelMarker',
  decorative: 'is hidden from assistive tech',
} as const;

export const rangeTimePicker = {
  name: 'RangeTimePicker',
  role: 'renders a group and a switch named by the day label',
  open: 'turning the switch on reveals the ranges and the add button',
  ranges: 'each range is a named group with From / To and a Remove button that reports its index',
  add: 'the add button reports clicks; it is disabled while in error',
  error: 'error shows an alert that describes the switch',
  disabled: 'disabled: the switch is disabled',
} as const;
