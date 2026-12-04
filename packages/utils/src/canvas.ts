/**
 * Shared, framework-free helpers for Canvas, CanvasNode and the canvas blocks
 * (Workflow canvas, Flow connector). React and Vue import the same math.
 */

/** Where the canvas looks: the world is drawn at `scale`, moved by `x`, `y` px. */
export interface CanvasCamera {
  x: number;
  y: number;
  scale: number;
}

/** A box in world units. */
export interface CanvasBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Room the fit leaves around the world, in px of the viewport. */
export interface CanvasInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const CANVAS_GRID = 20;

/** Clamps a scale to the canvas's zoom range. */
function clampCanvasScale(scale: number, min = 0.4, max = 1.6): number {
  return Math.max(min, Math.min(max, scale));
}

/** The camera that shows all of `bounds` inside a `width` × `height` viewport, never above `max`. */
export function fitCanvasCamera(
  bounds: CanvasBounds,
  width: number,
  height: number,
  insets: CanvasInsets,
  min = 0.4,
  max = 1,
): CanvasCamera {
  const bw = Math.max(1, bounds.x1 - bounds.x0);
  const bh = Math.max(1, bounds.y1 - bounds.y0);
  const aw = Math.max(1, width - insets.left - insets.right);
  const ah = Math.max(1, height - insets.top - insets.bottom);
  const scale = clampCanvasScale(Math.min(aw / bw, ah / bh), min, max);
  return {
    scale,
    x: insets.left + (aw - bw * scale) / 2 - bounds.x0 * scale,
    y: insets.top + (ah - bh * scale) / 2 - bounds.y0 * scale,
  };
}

/** Fits the bounds' width to the view and pins their top under `insets.top`
 *  (a page frame: read from the top, scroll down). Never above `max`. */
export function fitCanvasWidth(
  bounds: CanvasBounds,
  width: number,
  insets: CanvasInsets,
  min = 0.4,
  max = 1,
): CanvasCamera {
  const bw = Math.max(1, bounds.x1 - bounds.x0);
  const aw = Math.max(1, width - insets.left - insets.right);
  const scale = clampCanvasScale(aw / bw, min, max);
  return { scale, x: insets.left + (aw - bw * scale) / 2 - bounds.x0 * scale, y: insets.top - bounds.y0 * scale };
}

/** Where `el` sits inside `root`, in `root`'s own (unscaled) px: the offset
 *  chain, so a scaled canvas world does not skew it. */
export function offsetWithin(el: HTMLElement, root: HTMLElement): { x: number; y: number; w: number; h: number } {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    const p = n.offsetParent as HTMLElement | null;
    if (p && p !== root && !root.contains(p)) break;
    n = p;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** Zooms by `factor` keeping the world point under (`px`, `py`) still. */
export function zoomCanvasAt(cam: CanvasCamera, factor: number, px: number, py: number, min = 0.4, max = 1.6): CanvasCamera {
  const scale = clampCanvasScale(cam.scale * factor, min, max);
  const k = scale / cam.scale;
  return { scale, x: px - (px - cam.x) * k, y: py - (py - cam.y) * k };
}

/** Eases from one camera to another (`t` already eased). */
export function mixCanvasCamera(a: CanvasCamera, b: CanvasCamera, t: number): CanvasCamera {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, scale: a.scale + (b.scale - a.scale) * t };
}

/** Snaps a world value to the grid step. */
export function snapToGrid(v: number, step = 10): number {
  return Math.round(v / step) * step;
}

/**
 * A rounded rectangle that starts at the top centre and runs clockwise, so a
 * `pathLength="100"` outline fills from 12 o'clock (the approved progress outline).
 */
export function outlinePathFromTop(x: number, y: number, w: number, h: number, r: number): string {
  const f = (n: number) => Math.round(n * 100) / 100;
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return (
    `M${f(x + w / 2)} ${f(y)}H${f(x + w - rr)}A${f(rr)} ${f(rr)} 0 0 1 ${f(x + w)} ${f(y + rr)}` +
    `V${f(y + h - rr)}A${f(rr)} ${f(rr)} 0 0 1 ${f(x + w - rr)} ${f(y + h)}H${f(x + rr)}` +
    `A${f(rr)} ${f(rr)} 0 0 1 ${f(x)} ${f(y + h - rr)}V${f(y + rr)}A${f(rr)} ${f(rr)} 0 0 1 ${f(x + rr)} ${f(y)}Z`
  );
}

/** The `[data-canvas-node]` boxes inside a canvas world, in world units. */
export interface CanvasNodeBox {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  state: string;
  pill: boolean;
}

export function measureCanvasNodes(world: HTMLElement): CanvasNodeBox[] {
  const out: CanvasNodeBox[] = [];
  world.querySelectorAll<HTMLElement>('[data-canvas-node]').forEach((el) => {
    const card = (el.querySelector<HTMLElement>('[data-canvas-card]') ?? el) as HTMLElement;
    // offsetLeft/Top are relative to the world (the node is positioned in it); the card may sit lower when a tab is open.
    out.push({
      key: el.dataset.canvasNode ?? '',
      x: el.offsetLeft + card.offsetLeft,
      y: el.offsetTop + card.offsetTop,
      w: card.offsetWidth,
      h: card.offsetHeight,
      state: el.dataset.state ?? 'idle',
      pill: el.dataset.shape === 'pill',
    });
  });
  return out;
}

export function boundsOfNodes(nodes: readonly CanvasNodeBox[]): CanvasBounds | null {
  if (!nodes.length) return null;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const n of nodes) {
    x0 = Math.min(x0, n.x);
    y0 = Math.min(y0, n.y);
    x1 = Math.max(x1, n.x + n.w);
    y1 = Math.max(y1, n.y + n.h);
  }
  return { x0, y0, x1, y1 };
}

/** A link drawn on the minimap, between two node keys. */
export interface CanvasMinimapLink {
  from: string;
  to: string;
  state?: string;
}

export interface CanvasMinimapShape {
  nodes: Array<{ key: string; x: number; y: number; w: number; h: number; r: number; state: string }>;
  links: Array<{ key: string; d: string; state: string }>;
  /** The visible part of the world. */
  frame: { x: number; y: number; w: number; h: number };
  /** The veil outside the frame (even-odd path). */
  veil: string;
  /** Everything is already in view: the frame and veil hide. */
  all: boolean;
  /** Turns a point on the minimap back into world units. */
  scale: number;
  ox: number;
  oy: number;
}

/**
 * Lays out the minimap: the map scale fits the world and the view, so the
 * frame is never clipped; outside the frame is veiled.
 */
export function canvasMinimap(
  nodes: readonly CanvasNodeBox[],
  links: readonly CanvasMinimapLink[],
  cam: CanvasCamera,
  viewW: number,
  viewH: number,
  mapW: number,
  mapH: number,
  pad = 8,
): CanvasMinimapShape | null {
  const b = boundsOfNodes(nodes);
  if (!b || cam.scale <= 0) return null;
  const vx0 = -cam.x / cam.scale;
  const vy0 = -cam.y / cam.scale;
  const vx1 = vx0 + viewW / cam.scale;
  const vy1 = vy0 + viewH / cam.scale;
  const x0 = Math.min(b.x0 - 40, vx0);
  const y0 = Math.min(b.y0 - 40, vy0);
  const x1 = Math.max(b.x1 + 40, vx1);
  const y1 = Math.max(b.y1 + 40, vy1);
  const s = Math.min((mapW - pad * 2) / (x1 - x0), (mapH - pad * 2) / (y1 - y0));
  if (!(s > 0) || !isFinite(s)) return null;
  const ox = (mapW - (x1 - x0) * s) / 2 - x0 * s;
  const oy = (mapH - (y1 - y0) * s) / 2 - y0 * s;
  const X = (v: number) => Math.round((v * s + ox) * 10) / 10;
  const Y = (v: number) => Math.round((v * s + oy) * 10) / 10;
  const byKey = new Map(nodes.map((n) => [n.key, n]));
  const out: CanvasMinimapShape = {
    nodes: nodes.map((n) => {
      const w = Math.max(n.w * s, 6);
      const h = Math.max(n.h * s, 3.5);
      return { key: n.key, x: X(n.x + n.w / 2) - w / 2, y: Y(n.y), w, h, r: n.pill ? h / 2 : Math.min(2.5, h / 2), state: n.state };
    }),
    links: [],
    frame: { x: X(vx0), y: Y(vy0), w: (vx1 - vx0) * s, h: (vy1 - vy0) * s },
    veil: '',
    all: vx0 <= b.x0 && vy0 <= b.y0 && vx1 >= b.x1 && vy1 >= b.y1,
    scale: s,
    ox,
    oy,
  };
  for (const l of links) {
    const a = byKey.get(l.from);
    const c = byKey.get(l.to);
    if (!a || !c) continue;
    const ax = a.x + a.w / 2;
    const ay = a.y + a.h;
    const cx = c.x + c.w / 2;
    out.links.push({ key: `${l.from}>${l.to}`, d: `M${X(ax)} ${Y(ay)}V${Y((ay + c.y) / 2)}H${X(cx)}V${Y(c.y)}`, state: l.state ?? 'default' });
  }
  const f = out.frame;
  out.veil = `M0 0H${mapW}V${mapH}H0Z M${f.x} ${f.y}h${Math.round(f.w * 10) / 10}v${Math.round(f.h * 10) / 10}h${-Math.round(f.w * 10) / 10}Z`;
  return out;
}

/** The types a CanvasNode.Port can carry. A wire only joins ports of one type. */
export type CanvasPortType = 'text' | 'data' | 'image';

/** True when a wire may run from `from` into `to`. */
export function canvasPortsFit(fromType: CanvasPortType | undefined, toType: CanvasPortType | undefined): boolean {
  return !fromType || !toType || fromType === toType;
}

/**
 * Lanes for wires that cross the same gap, so parallel wires never share a
 * line: upward wires turn later the lower they start, downward ones the other
 * way round. Returns a px offset per wire key.
 */
export function canvasWireLanes(
  wires: ReadonlyArray<{ key: string; from: string; x1: number; y1: number; x2: number; y2: number }>,
  spacing = 12,
): Record<string, number> {
  const out: Record<string, number> = {};
  const used = new Set<string>();
  const base = (w: { x1: number; x2: number }) => (w.x1 + w.x2) / 2;
  for (const a of wires) {
    if (used.has(a.key)) continue;
    const grp = wires.filter((b) => !used.has(b.key) && Math.abs(base(b) - base(a)) < 30);
    grp.forEach((b) => used.add(b.key));
    const up = grp.filter((b) => b.y2 < b.y1).sort((p, q) => p.y1 - q.y1 || q.y2 - p.y2);
    const dn = grp.filter((b) => b.y2 >= b.y1).sort((p, q) => q.y1 - p.y1 || p.y2 - q.y2);
    const lanes = [...up, ...dn];
    const c = lanes.reduce((s, b) => s + base(b), 0) / lanes.length;
    const seen = new Map<string, number>();
    let li = 0;
    const laneOf: Record<string, number> = {};
    for (const b of lanes) {
      const k = b.from + (b.y2 < b.y1 ? 'u' : 'd');
      if (!seen.has(k)) seen.set(k, li++);
      laneOf[b.key] = seen.get(k)!;
    }
    for (const b of lanes) out[b.key] = Math.round(c + (laneOf[b.key]! - (li - 1) / 2) * spacing) - base(b);
  }
  return out;
}

/** A short line with `**bold**` parts ("Ticket **#48213** · 3 replies"), split for rendering. */
export interface CanvasTextPart {
  text: string;
  bold: boolean;
}
export function canvasTextParts(s: string): CanvasTextPart[] {
  return s
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((p) => (p.startsWith('**') && p.endsWith('**') && p.length > 4 ? { text: p.slice(2, -2), bold: true } : { text: p, bold: false }));
}
