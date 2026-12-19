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

/**
 * Keeps map labels inside their frame: each element is shifted sideways (through its
 * `--map-shift` custom property, which the label's CSS turns into a `translate`) until it
 * sits inside `frame` with `pad` px to spare, and then clear of the map's controls
 * (`[data-map-controls]`). Call it after layout, on every render of the label.
 */
export function mapKeepInside(els: Iterable<HTMLElement>, frame: HTMLElement, pad = 8, inset?: { left?: number | undefined; right?: number | undefined }): void {
  const list = Array.from(els);
  if (!list.length) return;
  list.forEach((el) => el.style.setProperty('--map-shift', '0px'));
  const box = frame.getBoundingClientRect();
  if (!box.width) return;
  // a panel laid over the map (the camera's inset) is not room for a label
  const f = { left: box.left + (inset?.left ?? 0), right: box.right - (inset?.right ?? 0) };
  const controls = Array.from(frame.querySelectorAll<HTMLElement>('[data-map-controls]')).map((c) => c.getBoundingClientRect());
  for (const el of list) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    let dx = 0;
    if (r.left < f.left + pad) dx = f.left + pad - r.left;
    else if (r.right > f.right - pad) dx = f.right - pad - r.right;
    for (const c of controls) {
      const hit = r.left + dx < c.right + pad && r.right + dx > c.left - pad && r.top < c.bottom + pad && r.bottom > c.top - pad;
      if (!hit) continue;
      const left = c.left - pad - r.right;
      if (r.left + left >= f.left + pad) dx = left;
    }
    if (dx) el.style.setProperty('--map-shift', `${dx.toFixed(1)}px`);
  }
}
