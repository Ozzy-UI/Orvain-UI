import { CHART_SIZE } from './constants';
import type { ChartBrush } from './scene';

/** A drag on a brush chart's overview: which part of the window was grabbed. */
export interface ChartBrushDrag {
  mode: 'left' | 'right' | 'move' | 'new';
  /** Item under the pointer when the drag began. */
  at: number;
  a: number;
  b: number;
}

const GRAB = CHART_SIZE.grab;

/** Keep a window inside [0, n] and at least `min` items wide. */
function clampWindow(br: Pick<ChartBrush, 'n' | 'min'>, a: number, b: number): [number, number] {
  const w = Math.max(br.min, Math.min(br.n, b - a));
  const from = Math.max(0, Math.min(br.n - w, a));
  return [from, from + w];
}

const toItem = (br: ChartBrush, px: number) => ((px - br.x0) / (br.x1 - br.x0)) * br.n;
const toX = (br: ChartBrush, v: number) => br.x0 + (v / br.n) * (br.x1 - br.x0);

/** Is the point on the overview strip? */
const brushOver = (br: ChartBrush, py: number): boolean => py >= br.y0 - CHART_SIZE.brushNudge && py <= br.y1 + CHART_SIZE.brushNudge;

/** What a pointer press on the overview grabs (or null off the strip). */
export function brushGrab(br: ChartBrush, px: number, py: number): ChartBrushDrag | null {
  if (!brushOver(br, py)) return null;
  const xa = toX(br, br.a);
  const xb = toX(br, br.b);
  const at = toItem(br, px);
  const mode = Math.abs(px - xa) < GRAB ? 'left' : Math.abs(px - xb) < GRAB ? 'right' : px > xa && px < xb ? 'move' : 'new';
  return { mode, at, a: br.a, b: br.b };
}

/** The window while a drag is at `px`. */
export function brushDrag(br: ChartBrush, d: ChartBrushDrag, px: number): [number, number] {
  const i = Math.max(0, Math.min(br.n, toItem(br, px)));
  switch (d.mode) {
    case 'move':
      return clampWindow(br, d.a + (i - d.at), d.b + (i - d.at));
    case 'left':
      return clampWindow(br, Math.min(i, d.b - br.min), d.b);
    case 'right':
      return clampWindow(br, d.a, Math.max(i, d.a + br.min));
    default:
      return clampWindow(br, Math.min(d.at, i), Math.max(d.at, i, Math.min(d.at, i) + br.min));
  }
}

/** The window a click on the overview (outside the window) opens. */
export function brushPress(br: ChartBrush, d: ChartBrushDrag): [number, number] {
  return d.mode === 'new' ? clampWindow(br, d.at, d.at + br.min) : [br.a, br.b];
}

/** Slider keys: arrows move the window (Shift: farther), up and down zoom, Home and End jump. */
export function brushKey(br: ChartBrush, key: string, shift: boolean): [number, number] | null {
  const len = br.b - br.a;
  const s = br.step * (shift ? 6 : 1);
  switch (key) {
    case 'ArrowLeft':
      return clampWindow(br, br.a - s, br.b - s);
    case 'ArrowRight':
      return clampWindow(br, br.a + s, br.b + s);
    case 'ArrowUp':
      return len <= br.min * 3 ? null : clampWindow(br, br.a + br.step, br.b - br.step);
    case 'ArrowDown':
      return clampWindow(br, br.a - br.step, br.b + br.step);
    case 'Home':
      return clampWindow(br, 0, len);
    case 'End':
      return clampWindow(br, br.n - len, br.n);
    default:
      return null;
  }
}
