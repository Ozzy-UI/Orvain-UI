/**
 * Chart colour palette shared by every chart part, chart item and composed
 * chart (React + Vue). Figma draws 8 series colours on the Key-Value and Chart
 * pages ("Chart Legend Dots v2", "Bar Chart Item v2", …):
 *
 * | ChartColor | Figma name                    | Fill    |
 * |------------|-------------------------------|---------|
 * | `neutral`  | 🩶 Neutral / 🤍 Light Gray     | #F2F2F2 |
 * | `grey`     | 🖤 Grey / 🩶 Gray              | #2A2A2A |
 * | `blue`     | 💙 Brand / 💙 Blue             | #005CF8 |
 * | `purple`   | 💜 Brand / 💜 Purple           | #9B49DD |
 * | `yellow`   | 💛 Yellow                      | #FDDA2A |
 * | `orange`   | 🧡 Orange                      | #FF9000 |
 * | `green`    | 💚 Green                       | #2ED714 |
 * | `red`      | ❤️ Red / 💔 Red                | #EC0D33 |
 *
 * The values live in `packages/tokens/src/chart.json` (`--orvain-chart-*`).
 * Some parts draw another shade of the same series colour (the v1 legend dot
 * uses #4C4C4C for grey and #229A14 for green; the legend bar uses #CBCBCB for
 * neutral), so each colour has three roles: `fill`, `dot` and `line`.
 */
export type ChartColor =
  | 'neutral'
  | 'grey'
  | 'blue'
  | 'purple'
  | 'yellow'
  | 'orange'
  | 'green'
  | 'red';

/** Every `ChartColor`, in Figma's variant order. */
export const CHART_COLORS: readonly ChartColor[] = [
  'neutral',
  'grey',
  'blue',
  'purple',
  'yellow',
  'orange',
  'green',
  'red',
];

/**
 * Which shade of a series colour a part paints.
 * - `fill`: bars, areas, donut segments, v2 legend swatches (Figma "Surface/Base").
 * - `dot`: the v1 legend dot and the ForceTip dot.
 * - `line`: the legend bar (Chart Legend Border).
 */
export type ChartColorRole = 'fill' | 'dot' | 'line' | 'accent' | 'soft';

/**
 * Extra shades the Chart page draws besides the 8 series colours (Donut v1/v2
 * blues, Bar Chart Item v2 accents, Donut v4 rings, the dark green of stacked
 * and grouped bars). Each one has the same token roles as a `ChartColor`.
 *
 * | ChartShade     | Fill    |
 * |----------------|---------|
 * | `blue-light`   | #3582FF |
 * | `blue-lighter` | #A6C5FF |
 * | `blue-dark`    | #0042B7 |
 * | `yellow-light` | #FCE262 |
 * | `orange-light` | #FFBE71 |
 * | `green-dark`   | #229A14 |
 * | `green-darker` | #186112 |
 */
export type ChartShade =
  | 'blue-light'
  | 'blue-lighter'
  | 'blue-dark'
  | 'yellow-light'
  | 'orange-light'
  | 'green-dark'
  | 'green-darker';

/** Every `ChartShade`. */
export const CHART_SHADES: readonly ChartShade[] = [
  'blue-light',
  'blue-lighter',
  'blue-dark',
  'yellow-light',
  'orange-light',
  'green-dark',
  'green-darker',
];

/** Any paint a chart accepts: a series `ChartColor` or one of its `ChartShade`s. */
export type ChartFill = ChartColor | ChartShade;

/** Figma "Theme" of chart fills: Solid, Ghost 20% or Ghost 8% opacity. */
export type ChartTheme = 'solid' | 'ghost20' | 'ghost8';

/** CSS custom property holding a chart colour, e.g. `var(--orvain-chart-fill-blue)`. */
export function chartColorVar(color: ChartFill, role: ChartColorRole = 'fill'): string {
  return `var(--orvain-chart-${role}-${color})`;
}

/**
 * Text colour for a series hue (tinted captions). Hues whose dot colour is too
 * light for 4.5:1 text have a darker `--orvain-chart-caption-*` token; the
 * others fall back to the dot colour.
 */
export function chartCaptionColorVar(color: ChartFill): string {
  return `var(--orvain-chart-caption-${color}, ${chartColorVar(color, 'dot')})`;
}

/** Opacity of a chart fill for a Figma theme (Solid 1, Ghost 20% 0.2, Ghost 8% 0.08). */
export function chartThemeOpacity(theme: ChartTheme = 'solid'): number {
  return theme === 'ghost20' ? 0.2 : theme === 'ghost8' ? 0.08 : 1;
}

/** Colour for the n-th series when the data doesn't set one (cycles the palette, skipping `neutral`). */
export function chartSeriesColor(index: number): ChartColor {
  const palette = CHART_COLORS.filter((c) => c !== 'neutral');
  const i = ((index % palette.length) + palette.length) % palette.length;
  return palette[i]!;
}

/**
 * CSS custom properties for one series colour, read by the chart items:
 * `--chart-color` (fill), `--chart-color-subtle` (accent edge) and
 * `--chart-color-soft` (area gradient / line nodes), each a `--orvain-chart-*`
 * token.
 */
export function chartFillVars(color: ChartFill, prefix = '--chart-color'): Record<string, string> {
  return {
    [prefix]: chartColorVar(color, 'fill'),
    [`${prefix}-subtle`]: chartColorVar(color, 'accent'),
    [`${prefix}-soft`]: chartColorVar(color, 'soft'),
  };
}
