import { TICK_SIZE } from './constants';
import { measure } from './text';

/**
 * One-line label fitting for the radial, hierarchy, flow, geo and distribution
 * scenes: a label is cut to the room it has with an ellipsis (the full text is
 * the mark's value card), so labels never overlap each other, run under marks
 * or leave the card.
 */
export function fit(s: string, max: number, size: number = TICK_SIZE, weight = 400): string {
  if (measure(s, size, weight) <= max) return s;
  let t = s.trimEnd();
  while (t.length > 1 && measure(`${t}…`, size, weight) > max) t = t.slice(0, -1).trimEnd();
  return t.length <= 1 && measure(`${t}…`, size, weight) > max ? '' : `${t}…`;
}

/** Whether `s` fits `max` px on one line. */
export const fits = (s: string, max: number, size: number = TICK_SIZE, weight = 400): boolean => measure(s, size, weight) <= max;

/**
 * The x and anchor of a label centred on `cx`, moved in (and the anchor
 * switched) so it stays between `lo` and `hi`.
 */
export function inside(cx: number, w: number, lo: number, hi: number): { x: number; anchor: 'start' | 'middle' | 'end' } {
  if (cx - w / 2 < lo) return { x: lo, anchor: 'start' };
  if (cx + w / 2 > hi) return { x: hi, anchor: 'end' };
  return { x: cx, anchor: 'middle' };
}

/** A rectangle a label or a mark covers. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The box a one-line label of width `w` covers when drawn at (x, baseline y). */
export function textBox(x: number, y: number, w: number, anchor: 'start' | 'middle' | 'end' = 'start', size = 12): Box {
  const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x0, x1: x0 + w, y0: y - size * 0.82, y1: y + size * 0.28 };
}

/** The box of a disc. */
export const discBox = (cx: number, cy: number, r: number): Box => ({ x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r });

/** Whether two boxes overlap (with `pad` px of air around `a`). */
export const overlaps = (a: Box, b: Box, pad = 0): boolean => a.x0 - pad < b.x1 && b.x0 < a.x1 + pad && a.y0 - pad < b.y1 && b.y0 < a.y1 + pad;

/** Boxes along a straight segment (so a label can avoid a line). */
export function lineBoxes(x1: number, y1: number, x2: number, y2: number, thick = 3): Box[] {
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x1 + ((x2 - x1) * i) / n;
    const y = y1 + ((y2 - y1) * i) / n;
    return { x0: x - thick, x1: x + thick, y0: y - thick, y1: y + thick };
  });
}

/** The first spot whose box is inside `bounds` and clear of every obstacle; null when none is. */
export function firstClear<T extends { box: Box }>(spots: readonly T[], obstacles: readonly Box[], bounds: Box, pad = 1): T | null {
  return spots.find((p) => p.box.x0 >= bounds.x0 && p.box.x1 <= bounds.x1 && p.box.y0 >= bounds.y0 && p.box.y1 <= bounds.y1 && !obstacles.some((o) => overlaps(p.box, o, pad))) ?? null;
}
