/**
 * The side-placement tour blocks' model: where the step card goes beside a target (flip to the other side,
 * then below or above, shift inside the stage, a bottom sheet on a phone), the hole the target shows through,
 * where a tooltip sits, the vertical-tabs keys, the focus trap and the saved progress. Pure functions on plain
 * numbers and data, no markup, so React and Vue draw the same blocks and the maths can be tested on its own.
 */

export type TourRailSide = 'right' | 'left' | 'bottom' | 'top';
export type TourRailAlign = 'start' | 'center' | 'end';
/** Where a card ended up; `dock` and `dock-top` are the phone sheet at the bottom or the top. */
export type TourRailPlacedSide = TourRailSide | 'dock' | 'dock-top';

/** A box in the stage's own coordinates (px from its top-left). */
export interface TourRailBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TourRailStageSize {
  width: number;
  height: number;
}

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** The side a card flips to. */
const TOUR_RAIL_OPPOSITE: Record<TourRailSide, TourRailSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** The target's box grown by `pad` on every side: the hole the page shows through. */
export function tourRailHoleBox(target: TourRailBox, pad: number): TourRailBox {
  return { x: target.x - pad, y: target.y - pad, w: target.w + 2 * pad, h: target.h + 2 * pad };
}

/** The hole's radius: concentric with the target (its radius plus the pad), a full pill for a round target. */
export function tourRailHoleRadius(targetRadius: number, pad: number, hole: TourRailBox, round = false): number {
  return round ? hole.h / 2 : Math.min(targetRadius + pad, hole.h / 2);
}

/** The four blurred panels around a hole (top, bottom, left, right); none has a negative size. */
export function tourRailVeilBoxes(hole: TourRailBox, stage: TourRailStageSize): [TourRailBox, TourRailBox, TourRailBox, TourRailBox] {
  const box = (x: number, y: number, w: number, h: number): TourRailBox => ({ x, y, w: Math.max(0, w), h: Math.max(0, h) });
  return [
    box(0, 0, stage.width, hole.y),
    box(0, hole.y + hole.h, stage.width, stage.height - hole.y - hole.h),
    box(0, hole.y, hole.x, hole.h),
    box(hole.x + hole.w, hole.y, stage.width - hole.x - hole.w, hole.h),
  ];
}

export interface TourRailPlaceOptions {
  /** The hole around the target. */
  hole: TourRailBox;
  stage: TourRailStageSize;
  /** The side the card prefers. */
  side: TourRailSide;
  align?: TourRailAlign | undefined;
  /** The card's preferred width. */
  width: number;
  /** The narrowest the card may get beside a target before it flips; default 230. */
  minWidth?: number | undefined;
  /** The card's height at a given width (the text wraps, so it is measured, not guessed). */
  measure: (width: number) => number;
  /** Stage height a docked control keeps free at the bottom (the checklist pill); default 0. */
  reserve?: number | undefined;
  /** Distance between the hole and the card; default 13. */
  gap?: number | undefined;
  /** Distance kept from the stage edge; default 10. */
  margin?: number | undefined;
  /** Stages narrower than this dock the card as a sheet; default 480. */
  dockBelow?: number | undefined;
}

export interface TourRailPlacement {
  side: TourRailPlacedSide;
  x: number;
  y: number;
  width: number;
  height: number;
  /** The tail's top-left (12px square, rotated 45deg), in the card's own coordinates; null on a sheet. */
  tail: { x: number; y: number } | null;
  /** The point the card grows from, in the card's own coordinates. */
  origin: { x: number; y: number };
}

/**
 * Places the step card beside its hole. It tries the preferred side, then the opposite one, then below and
 * above: the first side with room for at least `minWidth` (and, above or below, for the height) wins. Beside
 * the target the card centres on it (or aligns to its start or end) and shifts to stay inside the stage; the
 * tail is computed from the target's centre, so it still points at the right control after a shift. On a
 * narrow stage the card becomes a sheet at the bottom, or at the top when the target sits under it.
 */
export function placeTourRailCard(o: TourRailPlaceOptions): TourRailPlacement {
  const { hole, stage, measure } = o;
  const reserve = o.reserve ?? 0;
  const G = o.gap ?? 13;
  const M = o.margin ?? 10;
  const W = stage.width;
  const H = stage.height - reserve;
  if (W < (o.dockBelow ?? 480)) {
    const m = 8;
    const cw = W - 2 * m;
    const ch = measure(cw);
    let y = H - m - ch;
    let side: TourRailPlacedSide = 'dock';
    if (hole.y + hole.h > y - 6 && hole.y - 6 > m + ch) {
      y = m;
      side = 'dock-top';
    }
    return { side, x: m, y, width: cw, height: ch, tail: null, origin: { x: cw / 2, y: side === 'dock' ? ch : 0 } };
  }
  const minW = o.minWidth ?? 230;
  const order = [...new Set<TourRailSide>([o.side, TOUR_RAIL_OPPOSITE[o.side], 'bottom', 'top'])];
  type Candidate = { side: TourRailSide; x: number; y: number; t: number; cw: number; ch: number; fits: boolean };
  let best: Candidate | null = null;
  for (const side of order) {
    const avail = side === 'right' ? W - (hole.x + hole.w + G) - M : side === 'left' ? hole.x - G - M : W - 2 * M;
    const cw = Math.min(o.width, avail);
    if (cw < minW) continue;
    const ch = measure(cw);
    let x: number;
    let y: number;
    let t: number;
    let fits: boolean;
    if (side === 'bottom' || side === 'top') {
      y = side === 'bottom' ? hole.y + hole.h + G : hole.y - G - ch;
      fits = side === 'bottom' ? y + ch <= H - M : y >= M;
      x = o.align === 'start' ? hole.x : o.align === 'end' ? hole.x + hole.w - cw : hole.x + hole.w / 2 - cw / 2;
      x = clamp(x, M, W - M - cw);
      t = clamp(hole.x + hole.w / 2 - x, 22, cw - 22);
    } else {
      x = side === 'right' ? hole.x + hole.w + G : hole.x - G - cw;
      y = o.align === 'start' ? hole.y - 10 : o.align === 'end' ? hole.y + hole.h - ch + 10 : hole.y + hole.h / 2 - ch / 2;
      y = clamp(y, M, Math.max(M, H - M - ch));
      t = clamp(hole.y + hole.h / 2 - y, 22, ch - 22);
      fits = ch <= H - 2 * M;
    }
    const c: Candidate = { side, x, y, t, cw, ch, fits };
    if (fits) {
      best = c;
      break;
    }
    if (!best) best = c;
  }
  if (!best) {
    // Nothing is wide enough (a very narrow stage that is still not a sheet): fill the width below the hole.
    const cw = Math.max(0, W - 2 * M);
    const ch = measure(cw);
    best = { side: 'bottom', x: M, y: hole.y + hole.h + G, t: clamp(hole.x + hole.w / 2 - M, 22, Math.max(22, cw - 22)), cw, ch, fits: false };
  }
  if (!best.fits && (best.side === 'bottom' || best.side === 'top')) best.y = clamp(best.y, M, Math.max(M, stage.height - M - best.ch));
  const b = best.side;
  const tail = {
    x: b === 'right' ? -6 : b === 'left' ? best.cw - 6 : best.t - 6,
    y: b === 'bottom' ? -6 : b === 'top' ? best.ch - 6 : best.t - 6,
  };
  const origin = {
    x: b === 'right' ? 0 : b === 'left' ? best.cw : best.t,
    y: b === 'bottom' ? 0 : b === 'top' ? best.ch : best.t,
  };
  return { side: b, x: best.x, y: best.y, width: best.cw, height: best.ch, tail, origin };
}

export interface TourRailTipOptions {
  /** The control the tooltip names. */
  anchor: TourRailBox;
  /** The tooltip's own size. */
  tip: { w: number; h: number };
  stage: TourRailStageSize;
  /** `side`: beside the anchor (a rail item); `above`: over it, or under it when there is no room above. */
  mode: 'side' | 'above';
  gap?: number | undefined;
  margin?: number | undefined;
}

/** Where a tooltip sits: beside or above its control, flipped below when it would leave the stage, then shifted inside it. */
export function placeTourRailTip(o: TourRailTipOptions): { x: number; y: number } {
  const G = o.gap ?? 8;
  const M = o.margin ?? 6;
  const { anchor, tip, stage } = o;
  let x: number;
  let y: number;
  if (o.mode === 'side') {
    x = anchor.x + anchor.w + G;
    y = anchor.y + anchor.h / 2 - tip.h / 2;
    if (x + tip.w > stage.width - M && anchor.x - G - tip.w >= M) x = anchor.x - G - tip.w;
  } else {
    x = anchor.x + anchor.w / 2 - tip.w / 2;
    y = anchor.y - tip.h - G;
    if (y < M) y = anchor.y + anchor.h + G;
  }
  return { x: clamp(x, M, Math.max(M, stage.width - tip.w - M)), y: clamp(y, M, Math.max(M, stage.height - tip.h - M)) };
}

/** The index a vertical tab list moves to for a key (up and down wrap, Home and End jump), or null for any other key. */
export function tourRailKey(key: string, index: number, length: number): number | null {
  if (length <= 0) return null;
  if (key === 'ArrowDown') return (index + 1) % length;
  if (key === 'ArrowUp') return (index + length - 1) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return null;
}

/** Where Tab goes inside the card and its target: `from` is the focused index in the ring, null lets the browser move on. */
export function tourRailTrapIndex(from: number, length: number, shift: boolean): number | null {
  if (length <= 0) return null;
  if (shift && from <= 0) return length - 1;
  if (!shift && from === length - 1) return 0;
  return null;
}

/** The index the card's arrow keys step to: right goes on, left goes back, never past either end. */
export function tourRailArrowStep(key: string, index: number, length: number): number | null {
  if (key === 'ArrowRight') return index >= length - 1 ? null : index + 1;
  if (key === 'ArrowLeft') return index <= 0 ? null : index - 1;
  return null;
}

/** The state a tour keeps between visits: the step it stopped at, what was done by hand, whether it ended and how. */
export interface TourRailSaved {
  i: number;
  done: string[];
  ended: boolean;
  fin: boolean;
}

/** Reads saved progress; anything that is not a saved tour is null. */
export function tourRailParseSaved(raw: string | null | undefined): TourRailSaved | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<TourRailSaved> | null;
    if (!v || typeof v !== 'object') return null;
    return {
      i: typeof v.i === 'number' && v.i >= 0 ? Math.floor(v.i) : 0,
      done: Array.isArray(v.done) ? v.done.filter((d): d is string => typeof d === 'string') : [],
      ended: v.ended === true,
      fin: v.fin === true,
    };
  } catch {
    return null;
  }
}

export interface TourRailState {
  /** The step on show; -1 while the tour is closed from the start. */
  index: number;
  active: boolean;
  /** Keys of the steps the visitor did by hand (the hands-on tours count these, not skips). */
  done: readonly string[];
  /** Where Resume picks up (0 after a finished tour). */
  resumeAt: number;
  /** Whether the tour has ended since it last ran (the replay control shows). */
  ended: boolean;
  /** Whether the last end was the last step's Finish. */
  finished: boolean;
}

/** The state of a tour that has not started, from what it saved: running at the saved step, or closed with Resume. */
export function tourRailInitial(n: number, saved?: TourRailSaved | null): TourRailState {
  const done = saved?.done ?? [];
  const at = Math.max(0, Math.min(saved?.i ?? 0, n - 1));
  if (saved?.ended) return { index: -1, active: false, done, resumeAt: saved.fin ? 0 : at, ended: true, finished: saved.fin };
  return { index: at, active: true, done, resumeAt: at, ended: false, finished: false };
}

/** Moves to step `k` (out-of-range steps are ignored) and starts the tour if it was not running. */
export function tourRailGo(s: TourRailState, k: number, n: number): TourRailState {
  if (k < 0 || k >= n) return s;
  return { ...s, index: k, active: true, resumeAt: k, ended: false, finished: false };
}

/** The step after this one, or the end of the tour from the last. */
export function tourRailNext(s: TourRailState, n: number): TourRailState {
  return s.index >= n - 1 ? tourRailEnd(s, 'done') : tourRailGo(s, s.index + 1, n);
}

/** Ends the tour. A finished tour resumes from the start; an interrupted one resumes where it stopped. */
export function tourRailEnd(s: TourRailState, why: 'done' | 'skip' | 'pause'): TourRailState {
  if (!s.active) return s;
  return { ...s, active: false, ended: true, finished: why === 'done', resumeAt: why === 'done' ? 0 : s.index };
}

/** Marks a step done by hand; a step is only counted once, and only while the tour is running. */
export function tourRailHit(s: TourRailState, key: string): TourRailState {
  if (!s.active || s.done.includes(key)) return s;
  return { ...s, done: [...s.done, key] };
}

/** Clears what was done by hand (Replay from the start). */
export const tourRailReset = (s: TourRailState): TourRailState => ({ ...s, done: [] });

/** What a tour saves: `tourRailParseSaved` reads it back. */
export const tourRailSaveString = (s: TourRailState): string =>
  JSON.stringify({ i: s.ended ? s.resumeAt : Math.max(0, s.index), done: [...s.done], ended: s.ended, fin: s.finished } satisfies TourRailSaved);

/** The share of the hands-on steps done, 0..1, for the checklist ring. */
export const tourRailDoneShare = (done: number, total: number): number => (total <= 0 ? 0 : Math.min(1, Math.max(0, done / total)));
