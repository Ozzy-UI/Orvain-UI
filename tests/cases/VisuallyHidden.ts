/** Shared test-case titles for packages/{react,vue}/src/__tests__/VisuallyHidden.test.* */
export const visuallyHidden = {
  name: 'VisuallyHidden',
  hidden: 'draws its text in a visually hidden span that is not a live region',
  attrs: 'a class and extra attributes land on the span',
  live: 'live: a polite status div that reads its text when it changes',
  liveAssertive: 'live assertive: an alert div that interrupts',
  liveRole: 'live: a given role wins, and role null draws a bare aria-live region',
  as: 'as: draws the given tag, live or not',
  liveRegionWrapper: 'LiveRegion (deprecated) draws the same hidden div with aria-live and no role of its own',
} as const;
