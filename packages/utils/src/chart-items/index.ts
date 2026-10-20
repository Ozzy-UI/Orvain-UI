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
export function polarPoint(cx: number, cy: number, r: number, angle: number): ChartPoint {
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

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
