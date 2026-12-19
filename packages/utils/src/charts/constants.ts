/**
 * The chart engine's one constants module: every stroke width, marker size,
 * radius, opacity, dash, pattern and delay a scene builder may use, tied to a
 * design token.
 *
 * Attributes of an SVG scene cannot read CSS, so each number here mirrors a
 * token (`chart.canvas.*` in `chart-canvas.json`, or the design system's
 * radius, typography and badge tokens). `constants.test.ts` fails when a
 * number and its token drift apart. Scene builders import these names instead
 * of writing raw `sw:`, `r:` or opacity numbers (geometry and layout math stay
 * in the builders).
 */

import type { ChartTone } from './scene';

/** Stroke widths: token group `chart.canvas.stroke`. */
export const STROKE = {
  /** Chrome: grid, axis, crosshair, guide, strokes of tiny marks. */
  hair: 1,
  /** A mark outline, a whisker, a meaning line (average, target, limit). */
  mark: 1.5,
  /** A data line. */
  line: 2,
  /** A solid series line when several share the plot. */
  bold: 2.25,
} as const;
export type ChartStroke = keyof typeof STROKE;

/** Marker radii: token group `chart.canvas.dot`. */
export const DOT = {
  xs: 1.5,
  sm: 2,
  /** The live / latest point. */
  md: 3,
  /** The dot on the crosshair of the active mark. */
  hover: 3.5,
  lg: 5,
} as const;
export type ChartDotSize = keyof typeof DOT;

/** Bar corner radii: the design system's `borderRadius` xs, sm, tag, md, lg (px, before the corner scale). */
export const RADIUS = { xs: 2, sm: 4, tag: 6, md: 8, lg: 12 } as const;
export type ChartRadius = keyof typeof RADIUS;

/**
 * Wedge geometry of a round chart (polar area): steps of the spacing scale
 * (`global.spacing` 0.5, 1 and 5), px. `gap` is the clear space between two
 * wedges, `inset` the space between a well and the value inside it, `hole`
 * the radius of the empty centre (so no wedges meet in a point).
 */
export const WEDGE = { gap: 2, inset: 4, hole: 20 } as const;

/** Opacities: token group `chart.canvas.opacity`. */
export const OPACITY = {
  /** Marks the pointer is not on while another is active. */
  dim: 0.35,
  /** A series switched off in the legend. */
  off: 0.25,
  /** Fill under a line. */
  area: 0.14,
  areaStrong: 0.26,
  /** Ground behind a pattern. */
  ground: 0.07,
  groundStrong: 0.1,
  /** Pattern ink. `inkWash` is the barely-there step (a Poor band); `inkFull` is opaque ink. Engine-only steps, no token. */
  inkWash: 0.22,
  inkFaint: 0.45,
  inkSoft: 0.6,
  inkStrong: 0.8,
  inkFull: 1,
} as const;

/** The one dash pattern of a line that means something: token `chart.canvas.dash`. */
export const DASH = '1 3';

/** Geometry of the scene's hatch, tick and dot patterns: token group `chart.canvas.pattern`. */
export const PATTERN = {
  hatch: { gap: 5, width: 1.4, angle: 45 },
  tick: { width: 2, gap: 2 },
  dot: { gap: 5, radius: 1.35 },
} as const;

/**
 * Other geometries of the scene patterns, for a texture asked with a `look`
 * (the default look is `PATTERN`). Engine-only steps, no token.
 */
export const PATTERN_LOOK = {
  /** Tighter, heavier hatch. */
  tight: { hatch: { gap: 4, width: 1.5 }, tick: PATTERN.tick, dot: PATTERN.dot },
  /** A thinner hatch, ticks and dots: the stacked-area and bar fills. */
  light: { hatch: { gap: 5, width: 1.2 }, tick: { width: 1.5, gap: 2.5 }, dot: { gap: 5, radius: 1.2 } },
  /** Like `light`, with a wider hatch gap: the radar fills. */
  airy: { hatch: { gap: 6, width: 1.2 }, tick: { width: 1.5, gap: 2.5 }, dot: { gap: 5, radius: 1.2 } },
  /** A fine, wide-spaced hatch: bands and forecast washes. */
  fine: { hatch: { gap: 7, width: 1 }, tick: PATTERN.tick, dot: PATTERN.dot },
} as const;
/** Opaque ink, no ground: a plain tick or box fill. */
export const INK_PLAIN = { strength: 'full', ground: false } as const;
/** Opaque ink on a faint ground: the plain hatch of a bar, a sector or an area. */
export const INK_HATCH = { strength: 'full' } as const;
export type PatternLook = keyof typeof PATTERN_LOOK;

/**
 * The textures every chart part shares (scene patterns, SVG defs and CSS
 * classes). `hatch`, `stripes`, `dots` and `gradient` are the part textures,
 * their geometry the `chart.hatch`, `chart.stripes` and `chart.dots` tokens; `tick` is
 * the scene's own vertical tick. One registry: `ChartTextureDefs`,
 * `ChartTexture.module.css` and the engine read the same numbers.
 */
export const TEXTURES = {
  /** Part hatch (Figma "Stylish"): thick neutral diagonal bars. Tokens `chart.hatch.*`. */
  hatch: { angle: 45, line: 7.4, pitch: 12.5, opacity: 0.8 },
  stripes: { angle: 135, line: 2, pitch: 6 },
  dots: { size: 3, gap: 3 },
  /** The scene's fine patterns. Tokens `chart.canvas.pattern.*`. */
  scene: PATTERN,
} as const;

/** Draw-in delays (ms): token group `chart.canvas.motion`. */
export const STAGGER = { tight: 20, base: 40, wide: 60, late: 700 } as const;
export type ChartStagger = 'tight' | 'base' | 'wide';

/**
 * Draw-in delay of the i-th mark of a row: `i * step`, capped so the last mark
 * never starts later than `max` ms. The one helper for every `dl:`.
 */
export function stagger(i: number, o: { step?: ChartStagger; from?: number; max?: number } = {}): number {
  const d = (o.from ?? 0) + i * STAGGER[o.step ?? 'base'];
  return Math.round(o.max != null ? Math.min(d, o.max) : d);
}

/**
 * The text sizes the stylesheet renders (`font-size-xs` / `-sm` / `-2xl`).
 * `measure()` uses these, so label thinning, ellipsis and pill widths match
 * what is drawn.
 */
export const TEXT_SIZE = { tick: 12, label: 14, big: 24 } as const;

/** Size of a tick / category / title / unit label (CSS `.tick .cat .ttl .vl`). */
export const TICK_SIZE = TEXT_SIZE.tick;

/**
 * Map the size a builder asks for onto the size the stylesheet draws: 11 and
 * 12 are the tick size, 13 and 14 the value-label size.
 */
export function renderedSize(size: number): number {
  if (size <= TEXT_SIZE.tick) return TEXT_SIZE.tick;
  if (size <= TEXT_SIZE.label) return TEXT_SIZE.label;
  return size;
}

/** Badge geometry (`badge.geometryXs.*`, soft look, pill). */
export const BADGE = { height: 24, paddingInline: 8, fontSize: 12, gap: 4, glyph: 12 } as const;
export type ChartBadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error';

/**
 * The CSS paint of each tone, as the chart sheet's `.f<Tone>` fill classes draw
 * it (the legend keys paint from this table; `constants.test.ts` keeps it equal
 * to the stylesheet).
 */
export const TONE_VAR: Record<Exclude<ChartTone, 'none'>, `var(--${string})`> = {
  acc: 'var(--chart-acc)',
  t1: 'var(--chart-t1)',
  t2: 'var(--chart-t2)',
  t3: 'var(--chart-t3)',
  ink: 'var(--chart-ink)',
  card: 'var(--chart-card)',
  text: 'var(--chart-text)',
  purple: 'var(--orvain-chart-canvas-series-purple)',
  orange: 'var(--orvain-chart-canvas-series-orange)',
  green: 'var(--orvain-chart-canvas-series-green)',
  red: 'var(--orvain-chart-canvas-series-red)',
  onAcc: 'var(--orvain-chart-canvas-on-accent)',
  onPurple: 'var(--orvain-chart-canvas-on-purple)',
  grey: 'var(--orvain-chart-canvas-series-grey)',
  blue2: 'var(--orvain-chart-canvas-series-blue-light)',
  n1: 'var(--orvain-chart-canvas-neutral-1)',
  n2: 'var(--orvain-chart-canvas-neutral-2)',
  n3: 'var(--orvain-chart-canvas-neutral-3)',
  n4: 'var(--orvain-chart-canvas-neutral-4)',
  band1: 'var(--orvain-chart-canvas-band-poor)',
  band2: 'var(--orvain-chart-canvas-band-fair)',
  band3: 'var(--orvain-chart-canvas-band-good)',
  heat0: 'var(--orvain-chart-canvas-grid)',
  heat1: 'var(--orvain-chart-heat-blue-1)',
  heat2: 'var(--orvain-chart-heat-blue-2)',
  heat3: 'var(--orvain-chart-heat-blue-3)',
  heat4: 'var(--orvain-chart-heat-blue-4)',
  acct: 'var(--orvain-chart-canvas-accent-tint)',
  accd: 'var(--orvain-chart-canvas-accent-deep)',
  wash: 'var(--orvain-color-surface-softer)',
  h1: 'var(--orvain-chart-heat-blue-1)',
  h2: 'var(--orvain-chart-heat-blue-2)',
  h3: 'var(--orvain-chart-heat-blue-3)',
  h4: 'var(--orvain-chart-heat-blue-4)',
  hair: 'var(--orvain-chart-canvas-grid)',
  onN1: 'var(--orvain-chart-canvas-on-neutral-1)',
  s1: 'var(--orvain-chart-canvas-sequential-1)',
  s2: 'var(--orvain-chart-canvas-sequential-2)',
  s3: 'var(--orvain-chart-canvas-sequential-3)',
  s4: 'var(--orvain-chart-canvas-sequential-4)',
  s5: 'var(--orvain-chart-canvas-sequential-5)',
  s6: 'var(--orvain-chart-canvas-sequential-6)',
  o1: 'var(--orvain-chart-canvas-sequential-on-1)',
  o2: 'var(--orvain-chart-canvas-sequential-on-2)',
  o3: 'var(--orvain-chart-canvas-sequential-on-3)',
  o4: 'var(--orvain-chart-canvas-sequential-on-4)',
  o5: 'var(--orvain-chart-canvas-sequential-on-5)',
  o6: 'var(--orvain-chart-canvas-sequential-on-6)',
};

/** Network node radii, three steps by connections: token group `chart.canvas.node` (spacing 1.5 / 2 / 3). */
export const NODE = { sm: 6, md: 8, lg: 12 } as const;

/**
 * Sizes the chart views and builders share, in px. The gaps are steps of the
 * spacing scale (`global.spacing`: 2 is 8, 2.5 is 10, 3.5 is 14); the rest are
 * sizes of the plot itself (a chart's default width and least height, a service
 * row, the brush overview strip).
 */
export const CHART_SIZE = {
  /** Gap between the pointer and its value card (spacing 3.5). */
  pointerGap: 14,
  /** Gap between a focused mark and its value card (spacing 2.5). */
  markGap: 10,
  /** Offset of a floating tooltip (spacing 2). */
  floatOffset: 8,
  /** Reach of a brush window's edge handle (spacing 2). */
  grab: 8,
  defaultWidth: 560,
  minHeight: 220,
  /** One service row of the uptime chart. */
  serviceRow: 60,
  /** The overview strip of a brush chart. */
  overview: 44,
  /** How far a brush window's frame reaches past the overview strip, top and bottom. */
  brushNudge: 6,
  /** A chart state box narrower than this has no room for the icon tile and two lines: it turns into one line. */
  stateNarrow: 200,
  /** A strip lower than this has no room for the state's picture and two lines: a sparkline shows its compact text there. */
  stateRoom: 96,
} as const;

/**
 * Pointer targets: half the width of an axis brush strip and its pad beyond the
 * axis ends (px), the stroke width of the invisible line that widens a line's
 * target, and the fill opacity of an invisible (zero-opacity) hit area.
 */
export const HIT = { axisHalf: 14, axisPad: 4, stroke: 8, fillOpacity: 0 } as const;

/** Fill opacity of each step of a calendar-style intensity ramp (step 0 is the empty cell). */
export const RAMP_OPACITY = [1, 0.4, 0.55, 0.7, 0.85, 1] as const;

/** Named dash patterns of a series that must read without colour (multi-line charts). */
export const DASH_STYLE = { dashed: '6 4', dotted: '.5 4.5', dashDot: '10 3 .5 3' } as const;

/** Series differentiators of lines that share a plot: dash patterns, so the lines read without colour. */
export const SERIES_DASH: readonly (string | undefined)[] = [undefined, '5 3', '0 4.5'];
