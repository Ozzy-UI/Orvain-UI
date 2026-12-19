/** Shared test-case titles for packages/{react,vue}/src/__tests__/Overlay.test.*:
 *  the floating engine (@orvain/utils floating.ts) and the panels placed with it. */
export const engine = {
  name: 'computeFloatingLayout',
  place: 'places the panel on the requested side, offset from the anchor and aligned to its edge',
  flip: 'flips to the opposite side when the panel does not fit, or keeps the side with most room',
  shift: 'shifts along the anchor edge to stay inside the viewport padding',
  rtl: 'start / end alignment follows the reading direction',
  arrow: 'reports where the arrow meets the anchor centre, kept clear of the corners',
  anchorPoint: 'anchorPoint lines a point of the panel up with the anchor centre (tooltip tails)',
  anchorHidden: 'a panel hides while its anchor is scrolled out of the viewport, instead of sticking to the edge, and shows again when it is back',
} as const;

export const overlay = {
  name: 'Overlay',
  topLayer: 'an open menu inside an overflow:hidden container is lifted into the top layer and placed with fixed coordinates',
  closed: 'closing takes the panel out of the top layer',
  flip: 'near the viewport bottom the menu opens above its trigger',
  zIndex: 'floating panels and page layers take their z-index from the --orvain-z-index-* scale',
  dismiss: 'Escape and a press outside still close a panel in the top layer; a press inside does not',
  focus: 'focus moves into the menu and back to the trigger; the panel stays right after its trigger in DOM (Tab) order',
  popover: 'a Popover shifted at the viewport edge re-aims its tail at the trigger',
  listbox: 'a Select listbox in a clipping container is in the top layer, as wide as the field',
} as const;
