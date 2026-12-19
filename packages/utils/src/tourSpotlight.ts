/**
 * The Tour Spotlight blocks' engine: which step comes next, how far a carousel
 * strip has slid, the cut-out around a target, and where a card or a tooltip
 * sits inside its stage. Pure functions on plain numbers (rects are relative to
 * the stage), no markup and no DOM, so React and Vue lay out the same tours.
 */

export type TourSpotlightSide = 'top' | 'right' | 'bottom' | 'left';
export type TourSpotlightAlign = 'start' | 'center' | 'end';

/** A box inside the stage: x and y from its top left corner. */
export interface TourSpotlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const OPPOSITE: Record<TourSpotlightSide, TourSpotlightSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** `value` held between `min` and `max` (`max` wins when the range is inverted, so a box that cannot fit sits at its start). */
const tourClamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

/** What a step change does: go to a step, or end the tour past the last one (`next`) or do nothing before the first (`back`). */
export type TourMove = { kind: 'go'; index: number } | { kind: 'end' } | { kind: 'stay' };

export function tourMove(action: 'next' | 'back', index: number, count: number): TourMove {
  if (action === 'next') return index >= count - 1 ? { kind: 'end' } : { kind: 'go', index: index + 1 };
  return index <= 0 ? { kind: 'stay' } : { kind: 'go', index: index - 1 };
}

/** The sliding strip of pictures: step `index` sits at `-index * 100` percent of one frame. */
export const tourCarouselOffset = (index: number): number => -index * 100;

/** How far along the tour a step is, 1..count as a percentage (the progress line). */
export const tourProgress = (index: number, count: number): number => (count <= 0 ? 0 : ((index + 1) / count) * 100);

/** What a key does in a running tour: Escape ends it from anywhere, the arrows step while focus is inside the card. */
export function tourKeyAction(key: string, inCard: boolean): 'next' | 'back' | 'end' | null {
  if (key === 'Escape') return 'end';
  if (!inCard) return null;
  if (key === 'ArrowRight') return 'next';
  if (key === 'ArrowLeft') return 'back';
  return null;
}

/** Where Tab wraps to inside the card (and its target): the last stop on Shift+Tab from the first, the first on Tab from the last, else null (let the browser move). */
export function tourTabWrap(current: number, length: number, shift: boolean): number | null {
  if (length <= 0) return null;
  if (shift && current <= 0) return length - 1;
  if (!shift && current === length - 1) return 0;
  return null;
}

/** Marks a hands-on step done; the same set when it already was (so a repeat does not advance twice). */
export function tourMarkDone(done: ReadonlySet<string>, key: string): ReadonlySet<string> {
  if (done.has(key)) return done;
  return new Set([...done, key]);
}

/** The cut-out around a target: its box grown by `pad`, and the corner radius concentric with the target's own (a pill when `round`). */
export function tourHole(target: TourSpotlightRect, pad: number, targetRadius: number, round = false): TourSpotlightRect & { r: number } {
  const hole = { x: target.x - pad, y: target.y - pad, w: target.w + 2 * pad, h: target.h + 2 * pad };
  const r = round ? hole.h / 2 : Math.min(targetRadius + pad, hole.h / 2);
  return { ...hole, r };
}

/** The four blurred panes around a hole: above, below, left and right of it, so the hole itself stays sharp. */
export function tourVeils(hole: TourSpotlightRect, width: number, height: number): [TourSpotlightRect, TourSpotlightRect, TourSpotlightRect, TourSpotlightRect] {
  const box = (x: number, y: number, w: number, h: number): TourSpotlightRect => ({ x, y, w: Math.max(0, w), h: Math.max(0, h) });
  return [
    box(0, 0, width, hole.y),
    box(0, hole.y + hole.h, width, height - hole.y - hole.h),
    box(0, hole.y, hole.x, hole.h),
    box(hole.x + hole.w, hole.y, width - hole.x - hole.w, hole.h),
  ];
}

export interface TourPlaceInput {
  /** The cut-out the card points at. */
  hole: TourSpotlightRect;
  /** The stage the card must stay inside. */
  stage: { w: number; h: number };
  /** Preferred side of the target; the card flips to the opposite side, then bottom, then top, when it does not fit. */
  side: TourSpotlightSide;
  /** Where the card lines up with the target on a top or bottom side. */
  align?: TourSpotlightAlign | undefined;
  /** The card's width when there is room. */
  width: number;
  /** The narrowest the card may get before the next side is tried. Default 230. */
  minWidth?: number | undefined;
  /** Space kept free at the bottom of the stage (a dock, a button). Default 0. */
  reserve?: number | undefined;
  /** Gap between target and card. Default 13. */
  gap?: number | undefined;
  /** Margin to the stage's edge. Default 10. */
  margin?: number | undefined;
  /** A stage narrower than this docks the card to the bottom (or the top) as a sheet. Default 480. */
  dockBelow?: number | undefined;
  /** The card's height at a given width (the view measures its own content). */
  measure: (width: number) => number;
}

export interface TourPlacement {
  side: TourSpotlightSide | 'dock' | 'dock-top';
  x: number;
  y: number;
  width: number;
  height: number;
  /** The tail's top left corner inside the card; `null` when docked (no tail). */
  tail: { x: number; y: number } | null;
  /** Where the card grows from, in px inside the card. */
  origin: { x: number; y: number };
}

/** The spotlight tour card's width when the stage has room: one width for every
 *  spotlight variant (the 320px card of the Context Popover / Tour Card). */
export const TOUR_CARD_WIDTH = 320;

/**
 * Places a step card next to its target and keeps it inside the stage: flip to the
 * opposite side when the preferred one has no room, shift along the edge so no part
 * is clipped, and keep the tail on the target's centre. Under `dockBelow` the card
 * becomes a sheet at the bottom, or at the top when the target sits under it.
 */
export function placeTourCard(input: TourPlaceInput): TourPlacement {
  const { hole: h, stage, side, align = 'center', width, measure } = input;
  const minWidth = input.minWidth ?? 230;
  const gap = input.gap ?? 13;
  const M = input.margin ?? 10;
  const W = stage.w;
  const H = stage.h - (input.reserve ?? 0);
  if (W < (input.dockBelow ?? 480)) {
    const m = 8;
    const cw = W - 2 * m;
    const ch = measure(cw);
    let y = H - m - ch;
    let docked: 'dock' | 'dock-top' = 'dock';
    if (h.y + h.h > y - 6 && h.y - 6 > m + ch) {
      y = m;
      docked = 'dock-top';
    }
    return { side: docked, x: m, y, width: cw, height: ch, tail: null, origin: { x: cw / 2, y: docked === 'dock' ? ch : 0 } };
  }
  const order = [...new Set<TourSpotlightSide>([side, OPPOSITE[side], 'bottom', 'top'])];
  let best: (Omit<TourPlacement, 'tail' | 'origin' | 'side'> & { side: TourSpotlightSide; t: number }) | null = null;
  let fitsAll = false;
  for (const s of order) {
    const avail = s === 'right' ? W - (h.x + h.w + gap) - M : s === 'left' ? h.x - gap - M : W - 2 * M;
    const cw = Math.min(width, avail);
    if (cw < minWidth) continue;
    const ch = measure(cw);
    let x: number;
    let y: number;
    let t: number;
    let fits: boolean;
    if (s === 'bottom' || s === 'top') {
      y = s === 'bottom' ? h.y + h.h + gap : h.y - gap - ch;
      fits = s === 'bottom' ? y + ch <= H - M : y >= M;
      x = align === 'start' ? h.x : align === 'end' ? h.x + h.w - cw : h.x + h.w / 2 - cw / 2;
      x = tourClamp(x, M, W - M - cw);
      t = tourClamp(h.x + h.w / 2 - x, 22, cw - 22);
    } else {
      x = s === 'right' ? h.x + h.w + gap : h.x - gap - cw;
      y = align === 'start' ? h.y - 10 : align === 'end' ? h.y + h.h - ch + 10 : h.y + h.h / 2 - ch / 2;
      y = tourClamp(y, M, Math.max(M, H - M - ch));
      t = tourClamp(h.y + h.h / 2 - y, 22, ch - 22);
      fits = ch <= H - 2 * M;
    }
    const p = { side: s, x, y, t, width: cw, height: ch };
    if (fits) {
      best = p;
      fitsAll = true;
      break;
    }
    if (!best) best = p;
  }
  if (!best) {
    // Nothing is wide enough: take the narrowest allowed card under the target.
    const cw = Math.max(0, Math.min(width, W - 2 * M));
    const ch = measure(cw);
    best = { side: 'bottom', x: tourClamp(h.x + h.w / 2 - cw / 2, M, Math.max(M, W - M - cw)), y: h.y + h.h + gap, t: 22, width: cw, height: ch };
  }
  if (!fitsAll && (best.side === 'bottom' || best.side === 'top')) best.y = tourClamp(best.y, M, Math.max(M, stage.h - M - best.height));
  const b = best.side;
  const tail = {
    x: b === 'right' ? -6 : b === 'left' ? best.width - 6 : best.t - 6,
    y: b === 'bottom' ? -6 : b === 'top' ? best.height - 6 : best.t - 6,
  };
  const origin = {
    x: b === 'right' ? 0 : b === 'left' ? best.width : best.t,
    y: b === 'bottom' ? 0 : b === 'top' ? best.height : best.t,
  };
  return { side: b, x: best.x, y: best.y, width: best.width, height: best.height, tail, origin };
}

/** Where a tooltip sits: above its anchor (to its right on a rail), flipped below when there is no room above, and shifted so none of it leaves the stage. */
export function placeTourTip(input: { anchor: TourSpotlightRect; stage: { w: number; h: number }; tip: { w: number; h: number }; side?: 'top' | 'right'; gap?: number; margin?: number }): { x: number; y: number } {
  const { anchor: r, stage, tip } = input;
  const G = input.gap ?? 8;
  const M = input.margin ?? 6;
  let x: number;
  let y: number;
  if (input.side === 'right') {
    x = r.x + r.w + G;
    y = r.y + r.h / 2 - tip.h / 2;
  } else {
    x = r.x + r.w / 2 - tip.w / 2;
    y = r.y - tip.h - G;
    if (y < M) y = r.y + r.h + G;
  }
  return { x: tourClamp(x, M, stage.w - tip.w - M), y: tourClamp(y, M, stage.h - tip.h - M) };
}
