/** Shared test-case titles for packages/{react,vue}/src/__tests__/TimelineFamily.test.*
 *  (the Timeline family's shared rail and node options, and the Timeline
 *  options the blocks' looks brought in). */
export const timelineFamily = {
  railLook: 'TimelineConnectorLine look="dashed" and orientation="horizontal" add their classes; the default is a solid vertical line',
  nodeShape: 'TimelineStatusIcon shape="square" and size="sm" add their classes and draw a 14px glyph; the default is a 32px circle',
  nodeSlot: 'TimelineStatusIcon children (a free node) replace the glyph',
  density: 'Timeline v1 density: compact (default) adds the compact class, comfortable does not',
  squareNodes: 'Timeline v3 node="square": the square class on the list and square small tiles; a free node fills an event tile',
  timeColumn: 'Timeline v2 timeColumn sets --tl-time-col on the list and the Load more row',
  checkTick: 'Timeline v1: a task checkbox without `checked` ticks when clicked and reports it',
  nodePerEntry: 'Timeline v3: the free node fills only the entries that have one',
} as const;
