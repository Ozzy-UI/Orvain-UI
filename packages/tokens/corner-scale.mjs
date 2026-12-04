// Corner scale: which tokens are corner radii, and how their CSS value follows
// `--orvain-corner-scale` (see build.mjs). Shared by the build and its tests.

/** A radius at or above this is a pill (96, 128, 256, 999, 9999) and never scales. */
export const CORNER_SCALE_PILL = 96;

/** Corner radius tokens: names with `radius`, except radii that are not corners (a blur, an SVG ring). */
export const isCornerRadiusToken = (name) =>
  /radius/.test(name) && !/(^|-)(blur|ring)-radius/.test(name) && name !== '--orvain-corner-scale';

/** `12px` -> `calc(12px * var(--orvain-corner-scale, 1))`; references, 0 and pills are returned unchanged. */
export const scaleCornerValue = (value) => {
  const v = value.trim();
  const m = /^(\d*\.?\d+)(px)?$/.exec(v);
  if (!m) return value;
  const n = Number(m[1]);
  if (n <= 0 || n >= CORNER_SCALE_PILL) return value;
  return `calc(${v} * var(--orvain-corner-scale, 1))`;
};
