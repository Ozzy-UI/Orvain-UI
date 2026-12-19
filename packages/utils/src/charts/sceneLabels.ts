/**
 * Small helpers the comparison, distribution, flow, geo, maps and parts scenes
 * share: they put a label or a straight segment through the chart pieces, so a
 * builder does not hand-write a text or line literal.
 */
import type { ChartKit } from './kit';
import { STAGGER, TEXT_SIZE, stagger, type ChartStroke } from './constants';
import { ellipsize, measure } from './text';
import type { ChartCircle, ChartLegendEntry, ChartMarkFill, ChartNode, ChartPath, ChartState, ChartTone } from './scene';

type Anchor = 'start' | 'middle' | 'end';

export interface LabelOpts {
  anchor?: Anchor | undefined;
  /** Semi-bold (a lead row, the active mark). */
  strong?: boolean | undefined;
  halo?: boolean | undefined;
  series?: string | undefined;
  dl?: number | undefined;
  fade?: boolean | undefined;
  state?: ChartState | undefined;
  /** A second, muted run after the text. */
  suffix?: string | undefined;
  /** Full text of a label cut with an ellipsis. */
  title?: string | undefined;
  /** The uncut text: becomes the `title` when the shown text is shorter. */
  full?: string | undefined;
}

const titleOf = (s: string, o: LabelOpts): string | undefined => o.title ?? (o.full && o.full !== s ? o.full : undefined);

/** A tick label (muted, 12px). */
export function tickLabel(k: ChartKit, into: ChartNode[], x: number, y: number, s: string, o: LabelOpts = {}): void {
  if (o.strong) k.piece.valueLabel(into, x, y, s, { size: 'tick', tone: 'text', anchor: o.anchor, halo: o.halo, series: o.series, dl: o.dl, fade: o.fade, state: o.state, title: titleOf(s, o) });
  else k.piece.axisLabel(into, x, y, s, { kind: 'tick', anchor: o.anchor, halo: o.halo, series: o.series, dl: o.dl, fade: o.fade, state: o.state, title: titleOf(s, o) });
}

/** A category or row name (12px, text colour; semi-bold when `strong`). */
export function catLabel(k: ChartKit, into: ChartNode[], x: number, y: number, s: string, o: LabelOpts = {}): void {
  if (o.strong || o.suffix) k.piece.valueLabel(into, x, y, s, { size: 'tick', tone: 'text', strong: o.strong ?? false, anchor: o.anchor, halo: o.halo, suffix: o.suffix, series: o.series, dl: o.dl, fade: o.fade, state: o.state, title: titleOf(s, o) });
  else k.piece.axisLabel(into, x, y, s, { kind: 'cat', anchor: o.anchor, halo: o.halo, series: o.series, dl: o.dl, fade: o.fade, state: o.state, title: titleOf(s, o) });
}

/** The title of a group or a node (12px medium). */
export function titleLabel(k: ChartKit, into: ChartNode[], x: number, y: number, s: string, o: LabelOpts = {}): void {
  if (o.strong || o.suffix) k.piece.valueLabel(into, x, y, s, { size: 'tick', tone: 'text', strong: true, anchor: o.anchor, halo: o.halo, suffix: o.suffix, series: o.series, dl: o.dl, fade: o.fade, state: o.state, title: titleOf(s, o) });
  else k.piece.axisLabel(into, x, y, s, { kind: 'ttl', anchor: o.anchor, halo: o.halo, series: o.series, dl: o.dl, fade: o.fade, state: o.state, title: titleOf(s, o) });
}

/** A straight coloured segment (a whisker, a connector, an axis tick). */
export function segment(
  k: ChartKit,
  into: ChartNode[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tone: ChartTone,
  width: ChartStroke = 'hair',
  o: { series?: string | undefined; fade?: boolean | undefined; dl?: number | undefined; state?: ChartState | undefined } = {},
): ChartPath {
  const { line } = k.piece.seriesLine(into, `M${+x1.toFixed(2)},${+y1.toFixed(2)}L${+x2.toFixed(2)},${+y2.toFixed(2)}`, { tone, width, draw: false, series: o.series, fade: o.fade, dl: o.dl, state: o.state });
  return line;
}

/** The faint dotted guide behind a row (a track the value runs along). */
export function track(k: ChartKit, into: ChartNode[], x1: number, y1: number, x2: number, y2: number, o: { series?: string | undefined; fade?: boolean | undefined; dl?: number | undefined } = {}): void {
  k.piece.rule(into, { kind: 'track', x1, y1, x2, y2, series: o.series, fade: o.fade, dl: o.dl });
}

/**
 * A disc whose radius is data or layout (a bubble, a heatmap cell, a ring
 * around a cell). Fixed-size dots are `piece.point`.
 */
export function disc(
  k: ChartKit,
  into: ChartNode[],
  cx: number,
  cy: number,
  r: number,
  fill: ChartMarkFill,
  o: { outline?: ChartTone | undefined; fade?: boolean | undefined; dl?: number | undefined; fillOpacity?: number | undefined; grow?: 's' | undefined; series?: string | undefined } = {},
): ChartCircle {
  return k.piece.disc(into, cx, cy, r, fill, o);
}

/** Draw-in delay of a mark by its x position: a sweep from left to right. */
export const sweep = (x: number, width: number): number => stagger(Math.round((x / Math.max(1, width)) * 30), { step: 'tight', max: STAGGER.late });

import type { ChartLegendScale as LegendScale } from './scene';
export type { LegendScale };

/**
 * A legend entry that is a scale key. The entry carries `scale` for the legend
 * view to draw with LegendMarker type="scale".
 */
export function scaleEntry(label: string, scale: LegendScale, tone: ChartTone = 'none'): ChartLegendEntry {
  return { label, tone, texture: 'text', scale };
}

/* ---------- placement: one collision helper for every chart ---------- */

/** A rectangle a label or a mark takes, in scene px. */
export interface LabelBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The box of a text run: `y` is its baseline, `anchor` which end sits at `x`. */
export function textBox(x: number, y: number, s: string | number, o: { anchor?: Anchor | undefined; size?: number | undefined; weight?: number | undefined; lines?: number | undefined } = {}): LabelBox {
  const size = o.size ?? TEXT_SIZE.tick;
  const w = typeof s === 'number' ? s : measure(s, size, o.weight ?? 400);
  const x0 = o.anchor === 'end' ? x - w : o.anchor === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - size * 0.95, y1: y + size * 0.3 + ((o.lines ?? 1) - 1) * (size + 2) };
}

export const rectBox = (x0: number, y0: number, x1: number, y1: number): LabelBox => ({ x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) });

export function boxesHit(a: LabelBox, b: LabelBox, pad = 2): boolean {
  return a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.y0 < b.y1 + pad && a.y1 > b.y0 - pad;
}

/** Small boxes along a polyline (a data line is an obstacle, not one big box). */
export function polyBoxes(pts: readonly (readonly [number, number])[], pad = 2, step = 6): LabelBox[] {
  const out: LabelBox[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i]!;
    out.push({ x0: x - pad, x1: x + pad, y0: y - pad, y1: y + pad });
    const nx = pts[i + 1];
    if (!nx) continue;
    const n = Math.min(40, Math.floor(Math.hypot(nx[0] - x, nx[1] - y) / step));
    for (let j = 1; j <= n; j++) {
      const t = j / (n + 1);
      const px = x + (nx[0] - x) * t;
      const py = y + (nx[1] - y) * t;
      out.push({ x0: px - pad, x1: px + pad, y0: py - pad, y1: py + pad });
    }
  }
  return out;
}

/** How much of `b` the obstacles cover (px²): the measure that picks the least bad spot when none is free. */
const hitCount = (b: LabelBox, obstacles: readonly LabelBox[], pad: number): number =>
  obstacles.reduce((n, o) => {
    if (!boxesHit(b, o, pad)) return n;
    const w = Math.min(b.x1, o.x1 + pad) - Math.max(b.x0, o.x0 - pad);
    const h = Math.min(b.y1, o.y1 + pad) - Math.max(b.y0, o.y0 - pad);
    return n + Math.max(1, w * h);
  }, 0);

export interface LabelSpot {
  x: number;
  y: number;
  anchor: Anchor;
}

/**
 * The first spot whose text box touches no obstacle and stays inside `bounds`;
 * with none free, the one that touches the fewest. The one helper that keeps a
 * rule label, an end label or a value card off the data.
 */
export function placeLabel(spots: readonly LabelSpot[], s: string | number, obstacles: readonly LabelBox[], o: { size?: number | undefined; weight?: number | undefined; lines?: number | undefined; bounds?: { x0: number; x1: number } | undefined; pad?: number | undefined } = {}): LabelSpot {
  let best = spots[0]!;
  let bestHits = Infinity;
  for (const spot of spots) {
    const b = textBox(spot.x, spot.y, s, { anchor: spot.anchor, size: o.size, weight: o.weight, lines: o.lines });
    let hits = hitCount(b, obstacles, o.pad ?? 2);
    if (o.bounds && (b.x0 < o.bounds.x0 || b.x1 > o.bounds.x1)) hits += 100000;
    if (hits === 0) return spot;
    if (hits < bestHits) {
      bestHits = hits;
      best = spot;
    }
  }
  return best;
}

/**
 * Spots for the label of a horizontal rule across [x1, x2] at height `y`:
 * above then below the right end, the left end, then sliding along the rule.
 */
export function ruleSpots(y: number, x1: number, x2: number, s: string, size: number = TEXT_SIZE.tick): LabelSpot[] {
  const up = y - 6;
  const down = y + size + 4;
  const spots: LabelSpot[] = [
    { x: x2, y: up, anchor: 'end' },
    { x: x2, y: down, anchor: 'end' },
    { x: x1 + 6, y: up, anchor: 'start' },
    { x: x1 + 6, y: down, anchor: 'start' },
  ];
  const w = measure(s, size);
  for (let x = x2 - 12; x - w >= x1; x -= 12) {
    spots.push({ x, y: up, anchor: 'end' });
    spots.push({ x, y: down, anchor: 'end' });
  }
  return spots;
}

/**
 * The label of a horizontal reference rule (an average, a target, a limit):
 * `name` then `value`. It takes the first spot along the rule where no series
 * line, bar or label crosses it; when the whole name finds no free spot the
 * name is cut shorter step by step (full text in `title`), down to the value
 * alone. Only when not even the value fits free does it take the least
 * covered spot, so a series line never strikes through a long rule label.
 */
export function placeRuleLabel(
  y: number,
  x1: number,
  x2: number,
  name: string,
  value: string,
  obstacles: readonly LabelBox[],
  o: { size?: number | undefined; pad?: number | undefined } = {},
): { spot: LabelSpot; s: string; title?: string } {
  const size = o.size ?? TEXT_SIZE.tick;
  const full = name ? (value ? `${name} ${value}` : name) : value;
  const lo = Math.min(x1, x2);
  const hi = Math.max(x1, x2);
  const free = (s: string): LabelSpot | null => {
    const spots = ruleSpots(y, lo, hi, s, size);
    for (const spot of spots) {
      const b = textBox(spot.x, spot.y, s, { anchor: spot.anchor, size });
      if (b.x0 < lo || b.x1 > hi) continue;
      if (!obstacles.some((ob) => boxesHit(b, ob, o.pad ?? 5))) return spot;
    }
    return null;
  };
  const cands: string[] = [full];
  if (name) {
    const nw = measure(name, size);
    // the name cut to shorter and shorter widths, never below a few letters
    for (let room = nw - 24; room >= 48; room -= 24) {
      const cut = ellipsize(name, room, size);
      const s = value ? `${cut} ${value}` : cut;
      if (s !== cands[cands.length - 1]) cands.push(s);
    }
    if (value) cands.push(value);
  }
  for (const s of cands) {
    const spot = free(s);
    if (spot) return s === full ? { spot, s } : { spot, s, title: full };
  }
  const s = cands[cands.length - 1]!;
  const spot = placeLabel(ruleSpots(y, lo, hi, s, size), s, obstacles, { size, bounds: { x0: lo, x1: hi }, pad: o.pad ?? 5 });
  return s === full ? { spot, s } : { spot, s, title: full };
}

/** A label cut to `max` px with an ellipsis; the full text goes in the node's `title` when cut. */
export function fitText(s: string, max: number, size: number = TEXT_SIZE.tick): { s: string; title?: string } {
  const t = ellipsize(s, Math.max(0, max), size);
  return t === s ? { s } : { s: t, title: s };
}

/**
 * Category labels along the bottom of a bar chart: every n-th label (counted
 * from the last, or from `keep`) so none overlap; each is cut with an ellipsis (full text in
 * its `<title>`) to the room it has, and none leaves the chart. `slot` is the
 * width of one category.
 */
export function catAxis(k: ChartKit, items: readonly { cx: number; s: string; strong?: boolean | undefined }[], y: number, o: { slot: number; W: number; min?: number | undefined; keep?: number | undefined }): void {
  const n = items.length;
  if (!n) return;
  const wOf = (it: { s: string; strong?: boolean | undefined }) => measure(it.s, TEXT_SIZE.tick, it.strong ? 600 : 400);
  const widest = Math.max(...items.map(wOf));
  // room for a few letters in every band: no label is dropped, each is cut to its band and centred under its mark
  const per = o.slot - 6;
  if (widest + 10 > o.slot && per >= (o.min ?? 26)) {
    for (const it of items) {
      const full = wOf(it);
      const fit = full <= per ? { s: it.s } : fitText(it.s, per, TEXT_SIZE.tick);
      const w = Math.min(full, per);
      const cx = Math.min(o.W - w / 2, Math.max(w / 2, it.cx));
      tickLabel(k, k.bg, cx, y, fit.s, { anchor: 'middle', strong: it.strong, title: fit.title });
    }
    return;
  }
  const step = Math.max(1, Math.ceil((widest + 10) / o.slot));
  let limit = o.W;
  // every `step`-th label, counted from the last (or from `keep`, a label that must stay: the current month)
  const from = o.keep ?? n - 1;
  const idx: number[] = [];
  for (let i = from; i >= 0; i -= step) idx.push(i);
  for (let i = from + step; i < n; i += step) idx.push(i);
  idx.sort((a, b) => b - a);
  for (const i of idx) {
    const it = items[i]!;
    const full = wOf(it);
    const room = Math.max(0, Math.min(step * o.slot - 10, limit));
    const w = Math.min(full, Math.max(room, Math.min(full, o.min ?? 24)));
    let x1 = Math.min(it.cx + w / 2, limit);
    let x0 = x1 - w;
    if (x0 < 0) {
      x0 = 0;
      x1 = Math.min(w, limit);
    }
    const fit = w >= full ? { s: it.s } : fitText(it.s, w, TEXT_SIZE.tick);
    const centred = Math.abs((x0 + x1) / 2 - it.cx) < 0.5;
    tickLabel(k, k.bg, centred ? it.cx : x0, y, fit.s, { anchor: centred ? 'middle' : 'start', strong: it.strong, title: fit.title });
    limit = x0 - 10;
  }
}
