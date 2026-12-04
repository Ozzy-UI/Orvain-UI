/**
 * Placing things on a map without covering each other: a callout beside its
 * marker, and labels that thin out where they would overlap.
 */
import type { ScreenPoint } from './geo';

export type MapRect = [number, number, number, number];

export interface MapCalloutPlacement {
  x: number;
  y: number;
  side: 'above' | 'below' | 'right' | 'left';
}

/**
 * The best spot for a `w`×`h` callout next to a marker at `p` inside a
 * `W`×`H` map: above, below, right or left, kept inside the map, off its own
 * marker, clear of the `avoid` points and the `block` rectangles.
 */
export function mapCalloutPlacement(
  p: ScreenPoint,
  w: number,
  h: number,
  W: number,
  H: number,
  opts: { gap?: number | undefined; avoid?: ScreenPoint[] | undefined; block?: MapRect[] | undefined; sides?: MapCalloutPlacement['side'][] | undefined } = {},
): MapCalloutPlacement {
  const g = opts.gap ?? 16;
  const sides = opts.sides ?? ['above', 'below', 'right', 'left'];
  const at: Record<MapCalloutPlacement['side'], [number, number]> = {
    above: [p[0] - w / 2, p[1] - h - g],
    below: [p[0] - w / 2, p[1] + g],
    right: [p[0] + g, p[1] - h / 2],
    left: [p[0] - w - g, p[1] - h / 2],
  };
  let best: (MapCalloutPlacement & { s: number }) | null = null;
  sides.forEach((side, i) => {
    const [x0, y0] = at[side];
    const x = Math.max(10, Math.min(W - w - 10, x0));
    const y = Math.max(10, Math.min(H - h - 10, y0));
    let s = i * 0.5 + (Math.abs(x - x0) + Math.abs(y - y0)) / 6;
    if (x <= p[0] + 6 && x + w >= p[0] - 6 && y <= p[1] + 6 && y + h >= p[1] - 6) s += 100;
    for (const q of opts.avoid ?? []) if (q[0] > x - 6 && q[0] < x + w + 6 && q[1] > y - 6 && q[1] < y + h + 6) s += 6;
    for (const r of opts.block ?? []) if (x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]) s += 200;
    if (!best || s < best.s) best = { x, y, side, s };
  });
  const b = best as unknown as MapCalloutPlacement & { s: number };
  return { x: b.x, y: b.y, side: b.side };
}

/**
 * Which labels to show: in the given order (most important first), a label
 * is kept unless its box overlaps one already kept. Returns the kept keys.
 */
export function mapThinLabels<K>(items: { key: K; box: MapRect }[], pad = 0): Set<K> {
  const placed: MapRect[] = [];
  const kept = new Set<K>();
  for (const it of items) {
    const [x0, y0, x1, y1] = it.box;
    const r: MapRect = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    if (placed.every((q) => r[2] < q[0] || r[0] > q[2] || r[3] < q[1] || r[1] > q[3])) {
      placed.push(r);
      kept.add(it.key);
    }
  }
  return kept;
}
