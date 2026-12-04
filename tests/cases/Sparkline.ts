/** Shared test-case titles for packages/{react,vue}/src/__tests__/Sparkline.test.* */
export const sparkline = {
  name: 'Sparkline',
  decorative: 'is decorative (aria-hidden) unless named with aria-label (role="img")',
  line: 'type="line" draws a straight ChartLine on the data range with a dot on the last point',
  area: 'type="area" adds the area under the line',
  bars: 'type="bars" draws one ChartBarSegment per value from 0; the highlighted bar is solid, the others lighter',
  highlight: 'highlight picks a point by index; null draws no dot',
  baseline: 'baseline draws a dotted line at the level of the first value; off by default',
  average: 'average draws a dotted line at the mean of the values',
  size: 'width and height set the size; color paints the series',
  ghost: 'bars: ghost sets the strength of the pale bars, track off drops the grey base, minHeight lifts the 24px floor',
  axe: 'has no axe violations',
} as const;
