/**
 * Bubbles: the one look of a data-sized circle (Bubble, Bubble map) and the
 * label ladder that names them.
 *
 *   bubbleDisc(k, into, b, o)        A soft token tint with a hairline in its colour,
 *                                    on a card-coloured gap ring so overlaps cut clean;
 *                                    an optional soft texture inside (print, colour-blind);
 *                                    the lead bubble is solid accent.
 *   bubbleLabels(k, into, bs, o)     Inside if it fits and nothing covers it, else beside
 *                                    (right, left, above, below) where nothing is, else none
 *                                    (the value card names it).
 *   pickBubble(bs, px, py)           The smallest circle under the pointer, so a small one
 *                                    inside a big one stays reachable.
 */
import type { ChartKit } from './kit';
import { OPACITY, TEXT_SIZE } from './constants';
import { fit, overlaps, textBox, type Box } from './labelFit';
import { measure } from './text';
import type { ChartMarkFill, ChartNode, ChartTone } from './scene';

export interface Bubble {
  cx: number;
  cy: number;
  r: number;
  /** The colour of the tint and the hairline. */
  tone: ChartTone;
  /** The lead bubble: solid accent. */
  lead?: boolean | undefined;
  /** Short text tried inside (a code); `name` is tried beside it. */
  code?: string | undefined;
  name: string;
  /** No label beside it (only inside, or none). */
  insideOnly?: boolean | undefined;
  series?: string | undefined;
}

/** Draw one bubble into a mark's nodes. */
export function bubbleDisc(k: ChartKit, into: ChartNode[], b: Bubble, o: { texture?: ChartMarkFill | undefined; dl?: number | undefined } = {}): void {
  const g: ChartNode[] = [];
  if (b.lead) {
    k.piece.disc(g, b.cx, b.cy, b.r, 'acc', { ring: true });
  } else {
    k.piece.disc(g, b.cx, b.cy, b.r, 'card', { ring: true });
    k.piece.disc(g, b.cx, b.cy, b.r, b.tone, { fillOpacity: OPACITY.areaStrong });
    if (o.texture) k.piece.disc(g, b.cx, b.cy, b.r, o.texture);
    k.piece.disc(g, b.cx, b.cy, Math.max(0.5, b.r - 0.5), 'none', { outline: b.tone, hair: true });
  }
  into.push({ t: 'g', grow: 's', dl: o.dl, children: g });
}

const hitsDisc = (bx: Box, q: Bubble, pad = 1) => {
  const nx = Math.max(bx.x0, Math.min(q.cx, bx.x1));
  const ny = Math.max(bx.y0, Math.min(q.cy, bx.y1));
  return Math.hypot(q.cx - nx, q.cy - ny) < q.r + pad;
};

/**
 * Name every bubble it can, biggest first: inside, beside, or not at all.
 * `taken` holds boxes already placed (a callout); placed labels are added to it.
 * Returns the label node per bubble index (or null) so the caller can put each
 * into its bubble's mark.
 */
export function bubbleLabels(
  k: ChartKit,
  bs: readonly Bubble[],
  bounds: Box,
  taken: Box[],
  o: { beside?: boolean | undefined; halo?: boolean | undefined; maxW?: number | undefined } = {},
): (ChartNode[] | null)[] {
  const sz = TEXT_SIZE.tick;
  const out: (ChartNode[] | null)[] = bs.map(() => null);
  const order = bs.map((b, i) => ({ b, i })).sort((p, q) => q.b.r - p.b.r);
  for (const { b, i } of order) {
    const others = bs.filter((q) => q !== b);
    const into: ChartNode[] = [];
    const inTxt = b.code ?? b.name;
    const iw = measure(inTxt, sz, 600);
    const ib = textBox(b.cx, b.cy + 4, iw, 'middle', sz);
    if (iw + 8 < 2 * b.r && !others.some((q) => hitsDisc(ib, q, 0.5)) && !taken.some((t) => overlaps(ib, t, 1))) {
      taken.push(ib);
      k.piece.valueLabel(into, b.cx, b.cy + 4, inTxt, { anchor: 'middle', size: 'tick', halo: !b.lead && o.halo, ...(b.lead ? { tone: 'onAcc' as ChartTone } : {}), title: b.name });
      out[i] = into;
      continue;
    }
    if (b.lead || b.insideOnly || o.beside === false) continue;
    const s = fit(b.code ?? b.name, o.maxW ?? 96, sz, 500);
    if (!s) continue;
    const w = measure(s, sz, 500);
    const g = 4;
    const spots = [
      [b.cx + b.r + g, b.cy + 4, 'start'],
      [b.cx - b.r - g, b.cy + 4, 'end'],
      [b.cx, b.cy - b.r - g, 'middle'],
      [b.cx, b.cy + b.r + g + sz * 0.82, 'middle'],
    ] as const;
    for (const [x, y, an] of spots) {
      const bx = textBox(x, y, w, an, sz);
      if (bx.x0 < bounds.x0 || bx.x1 > bounds.x1 || bx.y0 < bounds.y0 || bx.y1 > bounds.y1) continue;
      if (bs.some((q) => hitsDisc(bx, q, 1.5)) || taken.some((t) => overlaps(bx, t, 2))) continue;
      taken.push(bx);
      k.piece.axisLabel(into, x, y, s, { anchor: an, halo: true, title: s === b.name ? undefined : b.name });
      out[i] = into;
      break;
    }
  }
  return out;
}

/** The smallest bubble under the pointer, else the nearest within `near` px; -1 for none. */
export function pickBubble(bs: readonly (Bubble & { key?: string })[], px: number, py: number, hidden?: ReadonlySet<string>, near = 6): number {
  let best = -1;
  let br = Infinity;
  let bd = Infinity;
  let nearest = -1;
  bs.forEach((b, i) => {
    if (b.key && hidden?.has(b.key)) return;
    const d = Math.hypot(b.cx - px, b.cy - py);
    if (d <= b.r && b.r < br) {
      br = b.r;
      best = i;
    }
    if (d - b.r < bd) {
      bd = d - b.r;
      nearest = i;
    }
  });
  if (best >= 0) return best;
  return bd <= near ? nearest : -1;
}
