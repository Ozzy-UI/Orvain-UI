/** Shared test-case titles for packages/{react,vue}/src/__tests__/TimelineRows.test.*
 *  (TimelineParts: TimeStamp, NowMarker, LoadMoreRow and TimelineRow). */
export const timeStamp = {
  name: 'TimeStamp',
  time: 'is a <time> with its dateTime, the label inside a soft neutral pill Badge',
  tones: 'tone live and late add their label colour class; muted adds neither',
} as const;

export const nowMarker = {
  name: 'NowMarker',
  label: 'reads "Now" with the time after it, in a live TimeStamp, followed by a hairline',
  custom: 'a label replaces "Now"; the trailing content sits after the line',
  vertical: 'axis vertical draws a vertical line and leaves out the trailing content',
} as const;

export const loadMoreRow = {
  name: 'LoadMoreRow',
  labels: 'says "Load more", or "Show N more" with a count, or a custom label',
  click: 'clicking the button fires the click once',
  loading: 'loading marks the button busy and ignores clicks',
} as const;

export const timelineRow = {
  name: 'TimelineRow',
  anatomy: 'draws the time column, the node, the content and the trailing slot',
  rail: 'a row has the rail below its node; last drops it; futureRail dashes it',
  current: 'the active row is aria-current="step"',
  plain: 'a row without a click handler is not a button and has no tab stop',
  interactive: 'an interactive row is a button: click, Enter and Space fire it, aria-expanded follows expanded',
  axe: 'has no axe violations',
} as const;
