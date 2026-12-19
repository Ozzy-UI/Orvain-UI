/**
 * Chart scene: what a chart draws, as plain data.
 *
 * A chart engine turns data and a width into a `ChartScene`; the React and Vue
 * `Chart` views render the same scene as real SVG elements. The engine never
 * builds markup, so charts render on the server and take part in the page like
 * any other component.
 */

import type { ChartBadgeTone } from './constants';

/** A colour role. `acc` is the chart's one accent; the rest are the neutral textures and series colours. */
export type ChartTone =
  | 'acc'
  | 't1'
  | 't2'
  | 't3'
  | 'ink'
  | 'card'
  | 'text'
  | 'purple'
  | 'orange'
  | 'green'
  | 'red'
  | 'onAcc'
  | 'onPurple'
  | 'grey'
  /** Series 7, the lighter blue. */
  | 'blue2'
  /** Neutral steps 1 (darkest) to 4 (lightest), a tint and a deeper step of the accent. */
  | 'n1' | 'n2' | 'n3' | 'n4' | 'acct' | 'accd'
  /** Qualitative band steps, Poor (darkest) to Good (lightest): the bullet chart's band ruler. */
  | 'band1' | 'band2' | 'band3'
  /** Heat steps: 0 is a quiet hour (the lightest hairline colour), 1 to 4 the chart.heat blue shades the Heatmap Table shares. */
  | 'heat0' | 'heat1' | 'heat2' | 'heat3' | 'heat4'
  /** The lightest surface wash (surface-softer): a track or the unselected part of a strip. */
  | 'wash'
  /** Heat steps 1 (lowest) to 4 of the chart's paint (`chart.heat.blue.*`): a heat bar, the shared heat family. */
  | 'h1' | 'h2' | 'h3' | 'h4'
  /** The lightest hairline colour (border-subtle): the empty track of a heat bar. */
  | 'hair'
  /** Text that reads on neutral step 1. */
  | 'onN1'
  /** Sequential ramp steps 1 (lowest) to 6, and the text tone that reads on each step. */
  | 's1' | 's2' | 's3' | 's4' | 's5' | 's6'
  | 'o1' | 'o2' | 'o3' | 'o4' | 'o5' | 'o6'
  | 'none';

/** A fill: a tone, or `p:<id>` for one of the scene's patterns. */
export type ChartMarkFill = ChartTone | `p:${string}`;

/** How a mark draws in on first reveal. */
export type ChartGrow = 'y' | 'yneg' | 'x' | 'xneg' | 's';

/** Line classes: `grid` and `base` are solid hairlines; `drop`, `dropAcc`, `track` and `ref` mean something (a value, a limit) and use the one dash. */
export type ChartLineKind = 'grid' | 'base' | 'drop' | 'dropAcc' | 'track' | 'ref' | 'plain';

/**
 * The state vocabulary every chart piece shares:
 * default, hover (the active mark), focus (keyboard), selected, dimmed (others
 * while one is active), projected (outlined with the shared hatch: a forecast)
 * and over (warm tone: past a limit).
 */
export type ChartState = 'default' | 'hover' | 'focus' | 'selected' | 'dimmed' | 'projected' | 'over';
export type ChartTextKind = 'tick' | 'cat' | 'ttl' | 'vl' | 'vlab' | 'big';

interface NodeBase {
  /** Legend series this node belongs to (dimmed when the series is hidden). */
  series?: string | undefined;
  grow?: ChartGrow | undefined;
  /** Fade in instead of growing. */
  fade?: boolean | undefined;
  /** Draw-in delay, ms. */
  dl?: number | undefined;
  /** Piece state (hover, focus, selected, dimmed): a class of the chart sheet. */
  state?: ChartState | undefined;
}

export interface ChartRect extends NodeBase {
  t: 'rect';
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number | undefined;
  fill: ChartMarkFill;
  fillOpacity?: number | undefined;
  /** Hairline outline tone (a projected bar). */
  outline?: ChartTone | undefined;
  /** Soft badge surface (a badge piece): draws the rect in the Badge soft tone. */
  badge?: ChartBadgeTone | undefined;
}
export interface ChartPath extends NodeBase {
  t: 'path';
  d: string;
  fill?: ChartMarkFill | undefined;
  stroke?: ChartTone | undefined;
  sw?: number | undefined;
  /** A card-coloured outline that separates the shape from its neighbours. */
  ring?: boolean | undefined;
  /** Draw the stroke in (line charts). */
  draw?: boolean | undefined;
  fillOpacity?: number | undefined;
  /** Dash pattern of the stroke ("6 4"). */
  dash?: string | undefined;
  /** Id of one of the scene's clip rects. */
  clip?: string | undefined;
  /** Stroke ends: round (default) or butt (a dashed stroke that reads as ticks). */
  cap?: 'butt' | undefined;
  /** Hairline outline tone drawn around a filled path (a projected bar). */
  outline?: ChartTone | undefined;
  /** A glyph stroke in the label colour of a Badge soft tone (the trend arrow of a change pill). */
  badge?: ChartBadgeTone | undefined;
  /** The stroke painted with one of the scene's patterns (a `fade`), in place of a tone. */
  paint?: `p:${string}` | undefined;
}
export interface ChartLine extends NodeBase {
  t: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  kind: ChartLineKind;
  stroke?: ChartTone | undefined;
  sw?: number | undefined;
}
export interface ChartCircle extends NodeBase {
  t: 'circle';
  cx: number;
  cy: number;
  r: number;
  fill: ChartMarkFill;
  /** Outline tone (an open dot is `fill: 'card'` with an `ink` outline). */
  outline?: ChartTone | undefined;
  /** Card-coloured ring that separates dots from the line behind them. */
  ring?: boolean | undefined;
  fillOpacity?: number | undefined;
  /** The outline is the hairline, not the mark stroke (a bubble's edge). */
  hair?: boolean | undefined;
}
export interface ChartText extends NodeBase {
  t: 'text';
  x: number;
  y: number;
  s: string;
  anchor?: 'start' | 'middle' | 'end' | undefined;
  kind?: ChartTextKind | undefined;
  strong?: boolean | undefined;
  /** Text tone when it sits on a coloured mark. */
  tone?: ChartTone | undefined;
  /** A second, muted run after the text (bullet chart: "of $4.5M"). */
  suffix?: string | undefined;
  /** A card-coloured outline so the text stays legible over lines and marks. */
  halo?: boolean | undefined;
  /** Rotation in degrees about the middle of the glyphs. */
  rot?: number | undefined;
  /** The full text of a label that was cut with an ellipsis: drawn as the element's `<title>`. */
  title?: string | undefined;
  /** Soft badge text (a badge piece): the label colour of the Badge soft tone. */
  badge?: ChartBadgeTone | undefined;
}
export interface ChartGroup extends NodeBase {
  t: 'g';
  children: ChartNode[];
  /** Translate the group's children, px. */
  tx?: number | undefined;
  ty?: number | undefined;
}
export type ChartNode = ChartRect | ChartPath | ChartLine | ChartCircle | ChartText | ChartGroup;

export interface ChartDot {
  x: number;
  y: number;
  tone: ChartTone;
  /** Open dot: a card fill with a tone outline. */
  hollow?: boolean | undefined;
}

export interface ChartTipRow {
  /** The row of the focused series (set a little bolder). */
  active?: boolean | undefined;
  /** Swatch: a tone or `p:<id>`; omit for a plain label/value row. */
  swatch?: ChartMarkFill | undefined;
  label: string;
  value: string;
  /** The sum of the rows above (drawn under a hairline). */
  total?: boolean | undefined;
}
export interface ChartTip {
  title: string;
  rows: ChartTipRow[];
  /** A soft Badge at the end of the header band ("Wettest"). */
  badge?: { label: string; tone?: ChartBadgeTone | undefined } | undefined;
}

/** One hoverable, focusable data mark (or group of shapes read as one). */
export interface ChartMark {
  series: string;
  /** Hover group: marks of another group keep their colour while this one is active. */
  hg?: string | undefined;
  /** Position of the data point (for the crosshair and the value card). */
  x?: number | undefined;
  y?: number | undefined;
  /** Dots drawn on the crosshair while the mark is active. */
  dots?: ChartDot[] | undefined;
  /** Click, Enter and Space fold or unfold this key (a tree node); the chart is redrawn with it in `folded`. */
  toggle?: string | undefined;
  /** Pointer target, [x, y, width, height]. */
  hit?: [number, number, number, number] | undefined;
  /** Paint the hit area with the hover wash (surface-softer) while the mark is active (a hover column). */
  wash?: boolean | undefined;
  tip: ChartTip;
  nodes: ChartNode[];
  /** Other marks that read as active with this one (a heatmap's row and column, a radar's polygon). */
  with?: number[] | undefined;
  /** Dotted guide path drawn while the mark is active (a scatter point's lines to the axes). */
  guide?: string | undefined;
  /** Nodes drawn only while the mark is active, above everything (the soft axis pills at the guide's ends). */
  pins?: ChartNode[] | undefined;
}

export interface ChartPattern {
  id: string;
  /** `fade` is a straight opacity ramp of the tone from (x1, y1) to (x2, y2): a flow lane that grows from its source. */
  kind: 'tick' | 'hatch' | 'dot' | 'fade';
  tone: ChartTone;
  /** Hatch and dot: cell size. Tick: gap. */
  gap: number;
  /** Hatch: line width. Tick: tick width. Dot: radius. */
  w: number;
  /** Opacity of a ground fill behind the pattern. */
  ground?: number | undefined;
  /** Opacity of the lines, ticks or dots. */
  op?: number | undefined;
  /** Hatch angle in degrees (default 45). */
  angle?: number | undefined;
  /** Fade: the ramp's ends (user space) and the opacity at its start (`op` is the end). */
  x1?: number | undefined;
  y1?: number | undefined;
  x2?: number | undefined;
  y2?: number | undefined;
  from?: number | undefined;
}

export interface ChartClip {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ChartScene {
  w: number;
  h: number;
  patterns: ChartPattern[];
  clips: ChartClip[];
  /**
   * Pointer mode: the mark nearest the pointer (or -1), for charts read along
   * an axis. The active mark then draws a crosshair and its dots.
   */
  pick?: ((x: number, y: number, hidden?: ReadonlySet<string>) => number) | undefined;
  crosshair?: { top: number; bottom: number } | undefined;
  /** Marks laid out series by series, this many per series (arrow up and down change series). */
  columns?: number | undefined;
  /** Mark the keyboard starts on. */
  start?: number | undefined;
  /** Fade the other series while one is active. */
  dim?: boolean | undefined;
  /** A draggable window on an overview strip (brush and zoom charts). */
  brush?: ChartBrush | undefined;
  /** A line of text under the plot (the brush's readout). */
  caption?: string | undefined;
  bg: ChartNode[];
  marks: ChartMark[];
  fg: ChartNode[];
  /**
   * Own keyboard model for the arrow keys: the index to move to, or null to
   * leave the key to the default model.
   */
  nav?: ((key: string, index: number) => number | null) | undefined;
  /** Brushable axes (parallel coordinates): drag on an axis to keep a range. */
  filter?: ChartFilterScene | undefined;
}

/** Ranges kept on each brushed axis, as fractions [from, to] of the axis (0 at the bottom). */
export type ChartFilters = Record<string, readonly [number, number]>;

export interface ChartFilterScene {
  axes: { id: string; x: number; top: number; bottom: number }[];
  /** Live status line ("Showing 14 of 64 accounts"). */
  status: string;
  /** Label of the action that removes every range. */
  clear: string;
  /** Whether any range is set. */
  active: boolean;
}

/** A scale key in the legend (LegendMarker `type="scale"`): size circles or a colour ramp, `level` 0 to 1. */
export interface ChartLegendScale {
  /** size: growing circles; ramp: colour steps; width: line widths (a flow map's lanes). */
  kind: 'size' | 'ramp' | 'width';
  /** `tone` paints a ramp step solid in that tone (a stepped heat scale) in place of the mix of `level`. */
  steps: { level: number; label?: string; texture?: 'solid' | 'hatch'; tone?: ChartTone }[];
}

/** The overview strip of a brush chart and the window it shows. */
export interface ChartBrush {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** Items in the whole series. */
  n: number;
  /** Smallest window, in items. */
  min: number;
  /** The visible window, [from, to) in items. */
  a: number;
  b: number;
  /** Items moved by an arrow key (Shift moves six times as far). */
  step: number;
  /** Spoken value of the window. */
  text: string;
}

export interface ChartLegendEntry {
  /** Series key it toggles; omit for a static key (not a button). */
  key?: string | undefined;
  label: string;
  tone: ChartTone;
  texture?: 'solid' | 'tick' | 'hatch' | 'dot' | 'ring' | 'line' | 'dash' | 'target' | 'text' | 'box' | 'soft' | 'none' | undefined;
  /** A scale key in place of the swatch (the label is read as its note). */
  scale?: ChartLegendScale | undefined;
}

export interface ChartTable {
  caption: string;
  columns: string[];
  rows: string[][];
}
