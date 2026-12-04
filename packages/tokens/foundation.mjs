// Token groups that always ship in dist/tokens.css, referenced or not: they are
// the public theming API (colour incl. focus rings, typography and the type scale,
// radius, border width, sizing, the spacing scale, shadow, motion, breakpoints, the
// chart palette and the forms/data theme extras). Component tokens ship only when code references
// them (usage.json). Shared by build.mjs and scripts/usage.mjs.
//
// The component token groups named `color-*` (Color Picker, Dots, Input Type,
// Sliders, Spectrum, Type Icon) are not foundation colour: they ship by usage too.
export const FOUNDATION =
  /^--orvain-(color(?!-(?:picker|dots|input-type|sliders|spectrum|type-icon)-)|typography|type-scale|type-responsive|motion|shadow|border-radius|border-width|sizing|radius|breakpoint|z-index|global-spacing|chart|forms-theme|data-theme)-/;
