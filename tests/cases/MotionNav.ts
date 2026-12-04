/** Shared test-case titles for packages/{react,vue}/src/__tests__/MotionNav.test.* (exit animations, tab indicator slide). */
export const motionNav = {
  name: 'Motion: navigation, feedback and overlays',
  tabSlide: 'a newly selected tab indicator slides in from the previous tab (offset + width ratio)',
  dialogExit: 'Dialog plays its exit under [data-closing] and closes when the panel animation ends',
  drawerExit: 'Drawer plays its exit under [data-closing] and closes when the panel animation ends',
  reopen: 'reopening mid-exit cancels the exit and keeps the dialog open',
  toastExit: 'a dismissed toast leaves the list at once, stays rendered (aria-hidden) until its exit ends',
  reduced: 'reduced motion skips the exit: overlays close and toasts leave at once',
} as const;
