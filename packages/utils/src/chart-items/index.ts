/**
 * Geometry helpers for the chart *items* (Figma "Chart" page 7006:30287):
 * bar fill ratios, stacking shares, line/area paths and donut arcs.
 *
 * Pure functions, shared by the React and Vue packages. They live apart from
 * `src/chart/` (scales, legends — parts branch) so the two can merge without
 * touching the same file.
 */

export interface ChartPoint {
  x: number;
  y: number;
}

/** `value / max` as a 0–1 ratio. Non-finite input, `max <= 0` → 0. */
export function chartRatio(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.min(Math.max(value / max, 0), 1);
}

/** Sum of the finite, positive values. */
export function chartSum(values: readonly number[]): number {
  return values.reduce((sum, v) => (Number.isFinite(v) && v > 0 ? sum + v : sum), 0);
}

export interface ChartStack {
  /** Share of each value in the 0–1 range (same order as the input). */
  shares: number[];
  /** Share left empty (track) when `max` is larger than the total. */
  rest: number;
  /** The scale used (`max` or, without it, the total). */
  total: number;
}

/**
 * Splits values into shares of one bar. Without `max` the values fill the
 * whole bar; with a larger `max` the remainder is returned as `rest`.
 */
export function chartStack(values: readonly number[], max?: number): ChartStack {
  const clean = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const sum = chartSum(clean);
  const total = max !== undefined && Number.isFinite(max) && max > sum ? max : sum;
  if (total <= 0) return { shares: clean.map(() => 0), rest: 1, total: 0 };
  const shares = clean.map((v) => v / total);
  return { shares, rest: Math.max(0, 1 - sum / total), total };
}

/** `M x y L …` straight polyline. */
export function linearLinePath(points: readonly ChartPoint[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${round(p.x)} ${round(p.y)}`).join(' ');
}

/**
 * Smooth line with horizontal tangents at every point (cubic Béziers whose
 * control points sit a third of the way along each step), the curve Figma's
 * Area Chart v1/v3 vectors use. It never overshoots above or below a point.
 */
export function smoothLinePath(points: readonly ChartPoint[]): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  let d = `M${round(first!.x)} ${round(first!.y)}`;
  let prev = first!;
  for (const p of rest) {
    const dx = (p.x - prev.x) / 3;
    d += ` C${round(prev.x + dx)} ${round(prev.y)} ${round(p.x - dx)} ${round(p.y)} ${round(p.x)} ${round(p.y)}`;
    prev = p;
  }
  return d;
}

/**
 * Stepped line: every point becomes a flat run `plateau` wide (centred on
 * the point, clipped at the ends) joined by straight ramps. Approximates the
 * hand-drawn Area Chart v2 silhouette.
 */
export function plateauLinePath(points: readonly ChartPoint[], plateau: number): string {
  if (points.length === 0) return '';
  const half = plateau / 2;
  const minX = points[0]!.x;
  const maxX = points[points.length - 1]!.x;
  const out: ChartPoint[] = [];
  for (const p of points) {
    out.push({ x: Math.max(minX, p.x - half), y: p.y });
    out.push({ x: Math.min(maxX, p.x + half), y: p.y });
  }
  return linearLinePath(out);
}

/** Closes a line path down to `baseline` so it can be filled as an area. */
export function areaPath(line: string, points: readonly ChartPoint[], baseline: number): string {
  if (!line || points.length === 0) return '';
  const first = points[0]!;
  const last = points[points.length - 1]!;
  return `${line} L${round(last.x)} ${round(baseline)} L${round(first.x)} ${round(baseline)} Z`;
}

/** Point on a circle; angle 0 = 12 o'clock, growing clockwise (radians). */
function polarPoint(cx: number, cy: number, r: number, angle: number): ChartPoint {
  return { x: cx + r * Math.sin(angle), y: cy - r * Math.cos(angle) };
}

/** Open circular arc from `a0` to `a1` (clockwise, radians), for stroked rings. */
export function strokeArcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const span = Math.min(Math.max(a1 - a0, 0), Math.PI * 2 - 1e-4);
  const s = polarPoint(cx, cy, r, a0);
  const e = polarPoint(cx, cy, r, a0 + span);
  const large = span > Math.PI ? 1 : 0;
  return `M${round(s.x)} ${round(s.y)} A${round(r)} ${round(r)} 0 ${large} 1 ${round(e.x)} ${round(e.y)}`;
}

/**
 * Filled ring sector between `rInner` and `rOuter` from `a0` to `a1`
 * (clockwise, radians) with rounded corners of `corner` px.
 */
export function annularSectorPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  a0: number,
  a1: number,
  corner = 0,
): string {
  const span = a1 - a0;
  if (span <= 0) return '';
  const thickness = rOuter - rInner;
  // Corners can't be larger than half the band or half the arc length.
  const c = Math.max(0, Math.min(corner, thickness / 2, (span * rInner) / 2));
  const dO = c / rOuter;
  const dI = c / rInner;
  const p = (r: number, a: number) => polarPoint(cx, cy, r, a);
  const pt = (q: ChartPoint) => `${round(q.x)} ${round(q.y)}`;
  const largeO = span - 2 * dO > Math.PI ? 1 : 0;
  const largeI = span - 2 * dI > Math.PI ? 1 : 0;
  return [
    `M${pt(p(rOuter - c, a0))}`,
    `Q${pt(p(rOuter, a0))} ${pt(p(rOuter, a0 + dO))}`,
    `A${round(rOuter)} ${round(rOuter)} 0 ${largeO} 1 ${pt(p(rOuter, a1 - dO))}`,
    `Q${pt(p(rOuter, a1))} ${pt(p(rOuter - c, a1))}`,
    `L${pt(p(rInner + c, a1))}`,
    `Q${pt(p(rInner, a1))} ${pt(p(rInner, a1 - dI))}`,
    `A${round(rInner)} ${round(rInner)} 0 ${largeI} 0 ${pt(p(rInner, a0 + dI))}`,
    `Q${pt(p(rInner, a0))} ${pt(p(rInner + c, a0))}`,
    'Z',
  ].join(' ');
}

export interface ChartArc {
  start: number;
  end: number;
}

/**
 * Start/end angles (radians, 0 = 12 o'clock, clockwise) for each share of a
 * full circle, leaving `gap` radians between neighbours. Zero shares get a
 * zero-length arc.
 */
export function donutArcs(shares: readonly number[], gap = 0): ChartArc[] {
  const full = Math.PI * 2;
  const visible = shares.filter((s) => s > 0).length;
  const usable = full - (visible > 1 ? gap * visible : 0);
  let angle = visible > 1 ? gap / 2 : 0;
  return shares.map((s) => {
    if (s <= 0) return { start: angle, end: angle };
    const start = angle;
    const end = start + s * usable;
    angle = end + (visible > 1 ? gap : 0);
    return { start, end };
  });
}

/** How a gauge arc is drawn: radial ticks, rounded blocks, or one solid band. */
export type GaugeArcShape = 'tick' | 'block' | 'solid';

export interface GaugeArcOptions {
  /** Share of the whole arc for each part, in order (0–1 each, summing to at most 1). */
  shares: readonly number[];
  /** Number of ticks or blocks (default 40; ignored by `solid`). */
  count?: number;
  /** Arc span in degrees, centred on 12 o'clock (default 180). */
  sweep?: number;
  /** Mark shape (default `tick`). */
  shape?: GaugeArcShape;
  /**
   * Band thickness in drawing units, the outer radius being 100 (default
   * 18 / 16 / 12 by shape); in px when `size` is set.
   */
  thickness?: number | undefined;
  /** Rendered width in px: `thickness` is then read in px at that width. */
  size?: number | undefined;
  /** Tick stroke width in drawing units (default 3). */
  tickWidth?: number;
}

export interface GaugeArcMark {
  /** Path: a tick line (`tick`), a ring sector (`block`) or an open arc to stroke (`solid`). */
  d: string;
  /** Index of the part it shows, or -1 for the track. */
  part: number;
}

export interface GaugeArcLayout {
  /** Drawing size (an SVG viewBox of `0 0 width height`). */
  width: number;
  height: number;
  /** Centre of the arc. */
  cx: number;
  cy: number;
  /** Outer radius (100) and band thickness, in drawing units. */
  radius: number;
  thickness: number;
  /** Track and value marks, track first for `solid`. */
  marks: GaugeArcMark[];
  /** Middle of the band at the two ends of the arc. */
  start: ChartPoint;
  end: ChartPoint;
}

const GAUGE_THICKNESS: Record<GaugeArcShape, number> = { tick: 18, block: 16, solid: 12 };

/**
 * Lays out a gauge arc of ticks, blocks or one band, centred on 12 o'clock.
 * A tick or block takes the colour of the part its middle falls in (the
 * track past the last part); `solid` draws the track and one arc per part.
 */
export function gaugeArcLayout({
  shares,
  count = 40,
  sweep = 180,
  shape = 'tick',
  thickness,
  size,
  tickWidth = 3,
}: GaugeArcOptions): GaugeArcLayout {
  const R = 100;
  const span = (Math.min(Math.max(sweep, 1), 359) * Math.PI) / 180;
  const half = span / 2;
  let units = thickness;
  if (thickness !== undefined && size !== undefined && size > 0) {
    // The drawing is 2 × (R + pad) wide; for `solid` the pad grows with the band.
    units =
      shape === 'solid'
        ? (2 * (R + 1) * thickness) / Math.max(size - thickness, 1)
        : (2 * (R + 1 + (shape === 'tick' ? tickWidth / 2 : 0)) * thickness) / size;
  }
  const t = Math.min(Math.max(units ?? GAUGE_THICKNESS[shape], 1), R - 1);
  const pad = (shape === 'tick' ? tickWidth / 2 : shape === 'solid' ? t / 2 : 0) + 1;
  const cx = R + pad;
  const cy = R + pad;
  const below = Math.max(0, -R * Math.cos(half));
  const n = Math.max(1, Math.round(count));
  const clean = shares.map((s) => (Number.isFinite(s) && s > 0 ? s : 0));
  const ends: number[] = [];
  clean.reduce((sum, s) => (ends.push(sum + s), sum + s), 0);
  const partAt = (pos: number) => ends.findIndex((e) => pos < e - 1e-9);

  const marks: GaugeArcMark[] = [];
  if (shape === 'solid') {
    const r = R - t / 2;
    marks.push({ d: strokeArcPath(cx, cy, r, -half, half), part: -1 });
    let from = 0;
    clean.forEach((s, part) => {
      const to = Math.min(1, from + s);
      if (to > from) marks.push({ d: strokeArcPath(cx, cy, r, -half + from * span, -half + to * span), part });
      from = to;
    });
  } else if (shape === 'block') {
    const gap = 2 / (R - t / 2);
    const step = span / n;
    for (let i = 0; i < n; i++) {
      const a0 = -half + i * step + (n > 1 ? gap / 2 : 0);
      const a1 = -half + (i + 1) * step - (n > 1 ? gap / 2 : 0);
      marks.push({ d: annularSectorPath(cx, cy, R, R - t, a0, a1, 1.5), part: partAt((i + 0.5) / n) });
    }
  } else {
    for (let i = 0; i < n; i++) {
      const a = n > 1 ? -half + (i * span) / (n - 1) : 0;
      const p0 = polarPoint(cx, cy, R - t, a);
      const p1 = polarPoint(cx, cy, R, a);
      marks.push({
        d: `M${round(p0.x)} ${round(p0.y)} L${round(p1.x)} ${round(p1.y)}`,
        part: partAt((i + 0.5) / n),
      });
    }
  }
  return {
    width: round(2 * cx),
    height: round(cy + below + pad),
    cx,
    cy,
    radius: R,
    thickness: t,
    marks,
    start: polarPoint(cx, cy, R - t / 2, -half),
    end: polarPoint(cx, cy, R - t / 2, half),
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
