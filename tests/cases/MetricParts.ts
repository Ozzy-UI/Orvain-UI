/** Shared test-case titles for packages/{react,vue}/src/__tests__/MetricParts.test.* */
export const metricParts = {
  name: 'MetricParts',
  shell: 'shell: a titled card with an icon chip, a period slot, a footer slot and aria-busy while loading',
  segmented: 'period: the segmented control names itself after the card and reports the chosen period',
  menu: 'period: the menu button opens the periods, marks the current one and reports the chosen one',
  value: 'value: shows units, currency and compact numbers, and reads the full value aloud',
  variant: 'value: variant stat draws the Key Value Stat figure (bold, its own line heights)',
  roll: 'value: rolling digits keep one column per digit and move it to the new digit',
  comparison: 'comparison: the glyph follows the number, the colour whether it is good (invert, neutral, flat)',
  ringed: 'comparison: appearance ringed draws the Change Summary pill with a chevron',
  text: 'comparison: text alone, and a target with bold figures',
  meta: 'meta and legend: pairs, swatches with values, and a legend that hides and shows series',
  footer: 'footer: freshness with its timestamp, a source and one link',
  states: 'states: loading announces itself, empty offers its action and error offers Retry',
  axe: 'has no axe violations',
} as const;
