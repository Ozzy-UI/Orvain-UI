/** Shared test-case titles for packages/{react,vue}/src/__tests__/Sparkline.test.* */
export const sparkline = {
  name: 'Sparkline',
  decorative: 'is decorative (aria-hidden) unless named with aria-label (role="img")',
  line: 'type="line" draws a straight ChartLine on the data range with a ChartLine point on the last value',
  area: 'type="area" adds one flat soft tint under the line (no gradient)',
  bars: 'type="bars" draws one round ChartBarSegment per value from 0; a chart colour uses soft shade steps (highlight step 3, the rest step 1)',
  winLoss: 'bars with a negative value: wins above a hairline axis, losses below in the soft grey steps (never red)',
  interactive: 'interactive: the pointer or the arrow keys pick a point; a crosshair, the hover point and tooltip B read it out',
  highlight: 'highlight picks a point by index; null draws no point',
  baseline: 'baseline draws a dotted ChartReference at the level of the first value; off by default',
  average: 'average draws a dotted ChartReference at the mean of the values',
  state: 'state="loading" shows a skeleton, "empty" an empty state and "error" an error state with a retry button; no line is drawn',
  size: 'width and height set the size; color paints the series',
  ghost: 'bars with a var(--…) paint: ghost sets the strength of the pale bars, track off drops the grey base, minHeight lifts the 24px floor',
  axe: 'has no axe violations',
} as const;
