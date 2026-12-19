/**
 * Geometry helpers for the chart *items* (Figma "Chart" page 7006:30287):
 * bar fill ratios and line/area paths.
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

/**
 * The Figma bar item frame in px: its short side (thickness) and long side. ChartBar's
 * sheet draws the same frame from the spacing scale (`--chart-bar-short` = spacing 16 - 1,
 * `--chart-bar-long` = spacing 20 + 12 + 2, at 4px a step).
 */
export const CHART_BAR_FRAME = { short: (16 - 1) * 4, long: (20 + 12 + 2) * 4 } as const;

/**
 * The share of a bar's length its fill draws. A vertical pill fill is never shorter
 * than the bar is thick (see `.pill.hasFill`): short + ratio x (long - short) of the
 * frame; any other fill draws the ratio itself. A label placed by the fill follows
 * this drawn length, so it never squeezes into an empty part shorter than its lines.
 */
export function chartBarDrawnRatio(ratio: number, pill: boolean, vertical: boolean): number {
  if (!pill || !vertical || ratio <= 0) return ratio;
  const start = CHART_BAR_FRAME.short / CHART_BAR_FRAME.long;
  return start + ratio * (1 - start);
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

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
