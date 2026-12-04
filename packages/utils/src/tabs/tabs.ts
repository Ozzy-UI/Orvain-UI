/**
 * Tabs maths shared by the tabs blocks: which tab a key moves to, which tabs
 * fit a track, which way a panel slides, where a bar label sits and how the
 * layout sketch rearranges. No markup; the React and Vue views draw it.
 */

/**
 * What an arrow key, Home or End does inside a tab list or radio group: the index it moves to
 * (wrapping), or `undefined` to leave the key alone. Tabs listen to Left and Right; a radio group
 * (`both`) also takes Up and Down.
 */
export function tabsKeyTarget(key: string, index: number, count: number, arrows: 'horizontal' | 'both' = 'horizontal'): number | undefined {
  if (count <= 0) return undefined;
  const both = arrows === 'both';
  if (key === 'ArrowRight' || (both && key === 'ArrowDown')) return (index + 1) % count;
  if (key === 'ArrowLeft' || (both && key === 'ArrowUp')) return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
}

/** The side a panel enters from: from the right when the new tab is further along, from the left otherwise. */
export const slideDirection = (from: number, to: number): 'next' | 'prev' => (to > from ? 'next' : 'prev');

/**
 * How many tabs fit a track of `available` px when the rest fold under a More button of
 * `moreWidth`. All of them when they fit on their own; never fewer than one.
 */
export function fitTabs(widths: number[], moreWidth: number, available: number, gap = 2): number {
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, widths.length - 1);
  if (total <= available) return widths.length;
  let n = widths.length;
  let w = total;
  while (n > 1 && w + gap + moreWidth > available) {
    n -= 1;
    w -= widths[n]! + gap;
  }
  return n;
}

export interface BarLabelPlace {
  place: 'in' | 'right' | 'left';
  /** Max width of the label when it sits outside its bar. */
  maxWidth?: number;
}

/** A timeline bar's label: inside when it fits, else just right of the bar, else left; never past the track. */
export function placeBarLabel(o: { labelWidth: number; barWidth: number; barLeft: number; trackWidth: number }): BarLabelPlace {
  if (o.labelWidth <= o.barWidth) return { place: 'in' };
  const need = o.labelWidth - 20;
  const right = o.trackWidth - o.barLeft - o.barWidth - 12;
  const left = o.barLeft - 12;
  const inside = o.barWidth - 20;
  if (right >= need || (right >= left && right > inside)) return { place: 'right', maxWidth: right };
  if (left >= need || left > inside) return { place: 'left', maxWidth: left };
  return { place: 'in' };
}

export type SketchView = 'list' | 'board' | 'timeline';
export type SketchTone = '' | 'ink' | 'br' | 'mut';
export interface SketchBox {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: SketchTone;
}
export interface SketchLabel {
  x: number;
  y: number;
  show: boolean;
}

/**
 * The layout sketch: the same eight blocks travel between rows (list), columns (board) and
 * bars (timeline) of a box `W` x `H`; the eight labels (three columns, five days) follow.
 */
export function sketchLayout(view: SketchView, W: number, H: number): { boxes: SketchBox[]; labels: SketchLabel[] } {
  const P = 14;
  const boxes: SketchBox[] = Array.from({ length: 8 }, () => ({ x: 0, y: 0, w: 4, h: 0, tone: '' as SketchTone }));
  const labels: SketchLabel[] = Array.from({ length: 8 }, () => ({ x: 0, y: 0, show: false }));
  const set = (i: number, x: number, y: number, w: number, h: number, tone: SketchTone = '') => {
    boxes[i] = { x, y, w: Math.max(4, w), h, tone };
  };
  if (view === 'list') {
    const rh = (H - P * 2 - 3 * 8) / 4;
    const tones: SketchTone[] = ['ink', 'br', 'mut', 'br'];
    for (let i = 0; i < 4; i++) {
      set(i * 2, P, P + i * (rh + 8), W - P * 2, rh);
      set(i * 2 + 1, W - P - 10 - 56, P + i * (rh + 8) + rh / 2 - 5, 56 - [0, 14, 24, 8][i]!, 10, tones[i]);
    }
  } else if (view === 'board') {
    const cw = (W - P * 2 - 16) / 3;
    const top = P + 16;
    const ch = 26;
    const cols = [[0, 1, 2], [3, 4, 5], [6, 7]];
    cols.forEach((c, ci) => c.forEach((bi, k) => set(bi, P + ci * (cw + 8), top + k * (ch + 6), cw, ch, k === 0 && ci === 1 ? 'br' : '')));
    for (let i = 0; i < 3; i++) labels[i] = { x: P + i * (cw + 8) + 2, y: P, show: true };
  } else {
    const lw = W - P * 2;
    const rh = 16;
    const top = P + 18;
    const bars: [number, number, number][] = [[0, 0.05, 0.35], [1, 0.4, 0.2], [2, 0.15, 0.45], [3, 0.62, 0.3], [4, 0, 0.25], [5, 0.3, 0.5], [6, 0.5, 0.4], [7, 0.1, 0.3]];
    bars.forEach(([bi, x, w], k) => set(bi, P + x * lw, top + Math.floor(k / 2) * (rh + 10), w * lw - 4, rh, k % 2 ? 'ink' : 'br'));
    bars.forEach(([bi], k) => {
      if (!(k % 2)) return;
      const a = boxes[bars[k - 1]![0]]!;
      const me = boxes[bi]!;
      const edge = a.x + a.w + 6;
      if (me.x < edge) boxes[bi] = { ...me, x: edge, w: Math.max(16, me.w - (edge - me.x)) };
    });
    for (let i = 3; i < 8; i++) labels[i] = { x: P + (i - 3) * (lw / 5), y: P - 2, show: true };
  }
  return { boxes, labels };
}
