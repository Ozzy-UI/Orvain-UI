/** Shared test-case titles for packages/{react,vue}/src/__tests__/Overlay.test.* (Tooltip, Popover, Toast). */
export const tooltip = {
  name: 'Tooltip',
  describes: 'the trigger is described by a hidden role="tooltip" (aria-describedby)',
  hover: 'hover opens after openDelay and closes after closeDelay (fake timers)',
  focus: 'keyboard focus opens it at once; blur closes it',
  escape: 'Escape closes it',
  disabled: 'disabled never opens',
  toggletip: 'dismissible: a toggletip — click toggles a named dialog, Dismiss closes and refocuses the trigger',
  axe: 'has no axe violations',
} as const;

export const popover = {
  name: 'Popover',
  trigger: 'trigger gets aria-haspopup="dialog", aria-expanded and aria-controls while open',
  focus: 'opening from the trigger moves focus into the panel',
  escape: 'Escape requests close with reason "escape" and refocuses the trigger',
  outside: 'a click outside requests close with reason "outside"',
  inside: 'a click inside does not close it',
  axe: 'has no axe violations',
} as const;

export const linksAccess = {
  name: 'LinksPopover access menu',
  pick: 'picking an access option closes the menu, shows the choice and returns focus to the link',
} as const;

export const toast = {
  name: 'Toast',
  announce: 'toast() shows a polite status (errors as an alert) inside the Notifications region',
  dismiss: 'the Dismiss button and Escape remove it',
  autoDismiss: 'auto-dismisses after its duration (fake timers); hover pauses the timer',
  action: 'an action button runs its handler and dismisses; action toasts are sticky',
  max: 'keeps at most `max` toasts (oldest dropped)',
} as const;
