import type { ChartLineKind, ChartMark, ChartNode, ChartState, ChartTone } from './scene';
import { STROKE } from './constants';

/**
 * What a framework view needs to draw one scene node: the SVG tag, CSS-module
 * class keys, plain attributes and the draw-in delay. React and Vue both map
 * this onto real elements, so the two stay in lockstep.
 */
export interface ChartNodeView {
  tag: 'rect' | 'path' | 'line' | 'circle' | 'text' | 'g';
  /** Keys of the chart stylesheet. */
  keys: string[];
  attrs: Record<string, string | number>;
  /** Draw-in delay in ms (set as `--dl`). */
  delay?: number | undefined;
  text?: string | undefined;
  suffix?: string | undefined;
  /** Full text of a cut label (the element's `<title>`). */
  title?: string | undefined;
  series?: string | undefined;
  /** Pattern id when the fill is a pattern. */
  children?: ChartNode[] | undefined;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fillKey = (t: ChartTone) => `f${cap(t)}`;
const strokeKey = (t: ChartTone) => `s${cap(t)}`;
const badgeFillKey = (t: string) => `bdg${cap(t)}`;
const badgeTextKey = (t: string) => `bdgT${cap(t)}`;
const badgeGlyphKey = (t: string) => `bdgG${cap(t)}`;

const GROW_KEY = { y: 'gy', yneg: 'gyNeg', x: 'gx', xneg: 'gxNeg', s: 'gs' } as const;
const LINE_KEY = { grid: 'gl', base: 'bl', drop: 'drop', dropAcc: 'dropAcc', track: 'trk', ref: 'ref', plain: '' } as const;
/** Stroke width of each line kind, unless the line sets its own `sw` (the sheet sets no width, so the attribute always applies). */
const LINE_WIDTH: Record<ChartLineKind, number> = { grid: STROKE.hair, base: STROKE.hair, drop: STROKE.hair, dropAcc: STROKE.hair, track: STROKE.mark, ref: STROKE.hair, plain: STROKE.hair };
/** Sheet classes of the piece states that change how a node draws (projected and over change the piece itself). */
const STATE_KEY: Partial<Record<ChartState, string>> = { hover: 'stHover', focus: 'stFocus', selected: 'stSelected', dimmed: 'stDimmed' };
const TEXT_KEY = { tick: 'tick', cat: 'cat', ttl: 'ttl', vl: 'vl', vlab: 'vlab', big: 'big' } as const;

/** A selected piece reads emphasised: boxes get the lightest hairline, text and strokes take full ink (never the hairline, which would wash them out). */
function selectedKey(n: ChartNode): string {
  if (n.t === 'text') return 'stInkText';
  if (n.t === 'line' || (n.t === 'path' && n.stroke) || (n.t === 'circle' && !!n.outline)) return 'stInkLine';
  return 'stSelected';
}

/** The element for a scene node. */
export function nodeView(n: ChartNode): ChartNodeView {
  const keys: string[] = [];
  const attrs: Record<string, string | number> = {};
  if (n.grow) keys.push(GROW_KEY[n.grow]);
  if (n.fade) keys.push('fd');
  const stateKey = n.state ? (n.state === 'selected' ? selectedKey(n) : STATE_KEY[n.state]) : undefined;
  if (stateKey) keys.push(stateKey);
  const base = { delay: n.dl, series: n.series };
  const fill = (f: string | undefined) => {
    if (!f) return;
    if (f.startsWith('p:')) attrs.fill = `url(#${f.slice(2)})`;
    else if (f === 'none') attrs.fill = 'none';
    else keys.push(fillKey(f as ChartTone));
  };
  switch (n.t) {
    case 'rect':
      if (n.badge) keys.push(badgeFillKey(n.badge));
      else fill(n.fill);
      if (n.outline) {
        keys.push(strokeKey(n.outline));
        attrs['stroke-width'] = STROKE.hair;
      }
      Object.assign(attrs, { x: n.x, y: n.y, width: n.w, height: n.h });
      if (n.r) attrs.rx = n.r;
      if (n.fillOpacity != null) attrs['fill-opacity'] = n.fillOpacity;
      return { tag: 'rect', keys, attrs, ...base };
    case 'path':
      fill(n.fill);
      attrs.d = n.d;
      if (n.stroke) {
        keys.push(strokeKey(n.stroke));
        attrs.fill = 'none';
        attrs['stroke-width'] = n.sw ?? STROKE.mark;
        attrs['stroke-linecap'] = 'round';
        attrs['stroke-linejoin'] = 'round';
      }
      if (n.outline) {
        keys.push(strokeKey(n.outline));
        attrs['stroke-width'] = STROKE.hair;
      }
      if (n.paint) {
        attrs.stroke = `url(#${n.paint.slice(2)})`;
        attrs.fill = 'none';
        attrs['stroke-width'] = n.sw ?? STROKE.mark;
        attrs['stroke-linecap'] = 'round';
        attrs['stroke-linejoin'] = 'round';
      }
      if (n.badge) {
        keys.push(badgeGlyphKey(n.badge));
        attrs.fill = 'none';
        attrs['stroke-width'] = n.sw ?? STROKE.mark;
        attrs['stroke-linecap'] = 'round';
        attrs['stroke-linejoin'] = 'round';
      }
      if (n.draw) {
        keys.push('dr');
        attrs.pathLength = 1;
      }
      if (n.ring) keys.push('ringStroke');
      if (n.fillOpacity != null) attrs['fill-opacity'] = n.fillOpacity;
      if (n.dash) attrs['stroke-dasharray'] = n.dash;
      if (n.cap) attrs['stroke-linecap'] = n.cap;
      if (n.clip) attrs['clip-path'] = `url(#${n.clip})`;
      return { tag: 'path', keys, attrs, ...base };
    case 'line':
      Object.assign(attrs, { x1: n.x1, y1: n.y1, x2: n.x2, y2: n.y2 });
      if (LINE_KEY[n.kind]) keys.push(LINE_KEY[n.kind]);
      if (n.stroke) keys.push(strokeKey(n.stroke));
      attrs['stroke-width'] = n.sw ?? LINE_WIDTH[n.kind];
      if (n.sw) attrs['stroke-linecap'] = 'round';
      return { tag: 'line', keys, attrs, ...base };
    case 'circle':
      Object.assign(attrs, { cx: n.cx, cy: n.cy, r: n.r });
      fill(n.fill);
      if (n.ring) keys.push('dot');
      if (n.fillOpacity != null) attrs['fill-opacity'] = n.fillOpacity;
      if (n.outline) {
        keys.push(strokeKey(n.outline));
        attrs['stroke-width'] = n.hair ? STROKE.hair : STROKE.mark;
      }
      return { tag: 'circle', keys, attrs, ...base };
    case 'text':
      Object.assign(attrs, { x: n.x, y: n.y, 'text-anchor': n.anchor ?? 'start' });
      keys.push(TEXT_KEY[n.kind ?? 'tick']);
      if (n.strong) keys.push('tx', 'b6');
      if (n.halo) keys.push('halo');
      if (n.tone) keys.push(fillKey(n.tone));
      if (n.badge) keys.push(badgeTextKey(n.badge));
      if (n.rot) attrs.transform = `rotate(${n.rot} ${n.x} ${n.y - 4})`;
      return { tag: 'text', keys, attrs, text: n.s, suffix: n.suffix, title: n.title, ...base };
    case 'g':
      if (n.tx || n.ty) attrs.transform = `translate(${n.tx ?? 0} ${n.ty ?? 0})`;
      return { tag: 'g', keys, attrs, children: n.children, ...base };
  }
}

export interface ChartBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

function nodeBounds(n: ChartNode, ox = 0, oy = 0, acc?: { x0: number; y0: number; x1: number; y1: number }): { x0: number; y0: number; x1: number; y1: number } {
  const b = acc ?? { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const add = (x: number, y: number) => {
    b.x0 = Math.min(b.x0, x + ox);
    b.x1 = Math.max(b.x1, x + ox);
    b.y0 = Math.min(b.y0, y + oy);
    b.y1 = Math.max(b.y1, y + oy);
  };
  switch (n.t) {
    case 'rect':
      add(n.x, n.y);
      add(n.x + n.w, n.y + n.h);
      break;
    case 'path': {
      const nums = n.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
      for (let i = 0; i + 1 < nums.length; i += 2) add(nums[i]!, nums[i + 1]!);
      break;
    }
    case 'line':
      add(n.x1, n.y1);
      add(n.x2, n.y2);
      break;
    case 'circle':
      add(n.cx - n.r, n.cy - n.r);
      add(n.cx + n.r, n.cy + n.r);
      break;
    case 'text':
      break;
    case 'g':
      n.children.forEach((c) => nodeBounds(c, ox + (n.tx ?? 0), oy + (n.ty ?? 0), b));
      break;
  }
  return b;
}

/** The area a mark covers (its hit area, or the extent of its shapes). */
export function markBounds(m: ChartMark): ChartBounds {
  if (m.hit) return { x: m.hit[0], y: m.hit[1], w: m.hit[2], h: m.hit[3] };
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  m.nodes.forEach((n) => nodeBounds(n, 0, 0, b));
  if (!Number.isFinite(b.x0)) return m.x != null && m.y != null ? { x: m.x, y: m.y, w: 0, h: 0 } : { x: 0, y: 0, w: 0, h: 0 };
  return { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 };
}

/**
 * Where to put the value card: next to the pointer (`anchored` false) or above
 * the focused mark, kept inside the plot.
 */
export function placeChartTip(o: { x: number; y: number; tipW: number; tipH: number; plotW: number; plotH: number; anchored: boolean; below?: number | undefined }): { left: number; top: number } {
  let left: number;
  let top: number;
  if (o.anchored) {
    left = o.x - o.tipW / 2;
    top = o.y - o.tipH - 10;
    if (top < 8) top = (o.below ?? o.y) + 10;
  } else {
    left = o.x + 14;
    if (left + o.tipW > o.plotW - 8) left = o.x - 14 - o.tipW;
    top = o.y - o.tipH - 14;
    if (top < 8) top = o.y + 18;
  }
  left = Math.max(8, Math.min(left, o.plotW - o.tipW - 8));
  top = Math.max(8, Math.min(top, o.plotH - o.tipH - 8));
  return { left, top };
}

/** The line a screen reader hears when a mark is focused. */
export function describeMark(m: ChartMark): string {
  return `${m.tip.title}: ${m.tip.rows.map((r) => `${r.label} ${r.value}`).join(', ')}`;
}
