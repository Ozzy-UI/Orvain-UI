/** Shared test-case titles for packages/{react,vue}/src/__tests__/AlertBlocks.test.* (the alert, toast and insight blocks). */
export const alertBlocks = {
  name: 'Alert blocks',
  mountsAll: 'all eighteen blocks mount a live region or status and unmount cleanly',
  mountsEach: 'every alert block mounts its status switch, the screen and a live alert',
  errorStays:
    'an error alert is role="alert" and keeps its meta "Stays until you close it"; the others are polite statuses',
  dismiss:
    'closing an alert leaves "Alert closed" with Show again, which brings it back and reports both',
  switchStatus: 'the status switch changes the alert and reports the new status',
  expandHolds: 'an expandable alert opens with aria-expanded and reports the toggle',
  toastSend:
    'the toast block sends a toast into a polite status region, and an error toast is role="alert"',
  toastDismiss: 'Escape dismisses the focused toast',
  insightUndo: 'dismissing an insight leaves an Undo note that brings it back',
  queueCount: 'the insight queue shows its position and steps with the arrow buttons',
} as const;

/** Shared test-case titles for the framework-free state of the alert, toast and insight blocks (@orvain/utils alertBlocks). */
export const alertMachines = {
  name: 'Alert block machines',
  alertTimer:
    'an alert counts down (6 s for success), pauses while hovered or open, and an error has no countdown',
  alertDismiss: 'dismissing leaves the alert out for a moment, then closed; Show again brings it back',
  alertJob: 'the wash look carries a job: busy at 0%, done after 2.8 s, success',
  toasterStack: 'the stack keeps four live toasts, an update redraws one, Escape dismisses and the clock never touches an error',
  announcer: 'the announcer clears a live region and says the message after a beat',
  queue: 'the queue steps, wraps, dismisses down to empty and comes back with Show again',
} as const;

