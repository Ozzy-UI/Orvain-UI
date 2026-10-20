// Token groups that always ship in dist/tokens.css, referenced or not: they are
// the public theming API (colour incl. focus rings, typography and the type scale,
// radius, border width, sizing, shadow, motion, breakpoints, the chart palette and
// the forms/data theme extras). Component tokens ship only when code references
// them (usage.json). Shared by build.mjs and scripts/usage.mjs.
export const FOUNDATION =
  /^--orvain-(color|typography|type-scale|type-responsive|motion|shadow|border-radius|border-width|sizing|radius|breakpoint|z-index|chart|forms-theme|data-theme)-/;
