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

export const popoverLooks = {
  name: 'Popover looks and placement options',
  raised: 'look="raised" draws the raised card with a caret (no tail) on the resolved side; arrow={false} hides the caret',
  options: 'width sets the panel width, tailOffset the tail position and glide marks the panel to slide',
  inline: 'inline renders the panel next to the trigger in the flow, not in the top layer',
  panel: 'PopoverPanel renders the raised card with its caret; caret={false} hides it and glide marks it to slide',
  panelPlain: 'PopoverPanel look default draws the plain Popover card without a caret, as a span inside text',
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
  tint: 'appearance="tint" renders each toast as a tint pill Premium Banner in its intent, with one action and a dismiss',
  island: 'appearance="island" shows one ink pill at a time: a newer toast takes it over, with its intent, one action and a dismiss',
  contained: 'contained places the viewport inside the provider\'s own box; without it the page-corner viewport is unchanged',
  chip: 'ToastChip is a plain polite status with no dismiss button: tone, size, tick, a second line and one or two actions that only run their handler',
  chipDuration: 'ToastChip with a duration reports the time is up once (fake timers); the pointer on it holds the clock',
} as const;
