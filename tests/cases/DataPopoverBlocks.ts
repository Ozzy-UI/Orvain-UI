/** Shared test-case titles for packages/{react,vue}/src/__tests__/DataPopoverBlocks.test.* (the Data popover blocks). */
export const dataPopoverBlocks = {
  name: 'Data popover blocks',
  open: 'DataPopoverDayBlock: the card is a dialog on the last day with its total, split and a row per device, without taking focus',
  pick: 'DataPopoverDayBlock: clicking a day moves the card there, clicking the open day closes it and puts focus back on the day',
  chartKeys: 'DataPopoverDayBlock: the arrow keys in the chart move focus and the card follows, Home and End reach the ends',
  cardKeys: 'DataPopoverDayBlock: the arrow keys in the card move to the next day, Escape closes it and returns focus',
  analytics: 'DataPopoverDayBlock: the link to analytics reports the day and says it is opening',
  long: 'DataPopoverDayBlock: long figures and the long desktop name are shown in full',
  glideFocus: 'DataPopoverGlideBlock: focusing a day shows the card at once and the arrow keys carry it along',
  glideHover: 'DataPopoverGlideBlock: hovering a day shows the card after a short delay and leaving closes it',
  glidePin: 'DataPopoverGlideBlock: a click pins the card, focus moves to the compare switch and the deltas show a sign',
  glideEscape: 'DataPopoverGlideBlock: Escape closes the card and returns focus to the day',
  drillRows: 'DataPopoverDrillBlock: each device is a button that names its figure and share, the arrows move between rows',
  drillIn: 'DataPopoverDrillBlock: Right or Enter opens a device breakdown with a Back; Left or Back returns to the row',
  drillEscape: 'DataPopoverDrillBlock: Escape closes the card from a breakdown',
} as const;

export const dataPopoverEngine = {
  name: 'data popover engine',
  days: 'dataPopDays: fourteen days from Wednesday 4 February, totals, shares and the long multiplier',
  delta: 'dataPopDelta: the change against the week before carries a sign and a real minus',
  subs: 'dataPopSubs: the shares of a device add up to its figure',
  dayKey: 'dataPopDayKey: arrows, Home and End move the day and stop at the ends',
  rowKey: 'dataPopRowKey: arrows wrap between rows and Right opens the focused one',
  caret: 'dataPopCaret: the tail is drawn only when it lands away from the card edges',
  hover: 'createDataPopHover: opens after a delay, at once while warm, never while pinned, closes unless held',
  labels: 'dataPopLabels: the long and short day labels come from the translator',
} as const;
