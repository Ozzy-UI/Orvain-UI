import { type Rgb, clamp01, hexToRgb, mixRgb, rgbCss, rgbToHex } from './math';

export type GradientType = 'linear' | 'radial' | 'conic';
export type GradientSpace = 'srgb' | 'oklch';

export interface GradientStop {
  id: number;
  hex: string;
  /** Opacity 0-1 (1 when full). */
  a: number;
  /** Position, percent. */
  at: number;
}
export interface GradientState {
  type: GradientType;
  angle: number;
  space: GradientSpace;
  stops: GradientStop[];
}

let stopSeq = 1000;
const nextStopId = (): number => ++stopSeq;

export const sortedStops = (stops: GradientStop[]): GradientStop[] => [...stops].sort((a, b) => a.at - b.at);
export const stopCss = (s: GradientStop): string => (s.a < 1 ? rgbCss(hexToRgb(s.hex) ?? [0, 0, 0], s.a) : s.hex);
export const wrapAngle = (a: number): number => ((Math.round(a) % 360) + 360) % 360;

export interface GradientCssOptions {
  type?: GradientType;
  angle?: number;
  space?: GradientSpace;
}
export function gradientCss(g: Pick<GradientState, 'type' | 'angle' | 'space' | 'stops'>, o: GradientCssOptions = {}): string {
  const list = sortedStops(g.stops).map((s) => `${stopCss(s)} ${Math.round(s.at)}%`).join(', ');
  const ok = (o.space ?? g.space) === 'oklch';
  const type = o.type ?? g.type;
  const ang = o.angle ?? g.angle;
  if (type === 'radial') return `radial-gradient(circle${ok ? ' in oklch' : ''}, ${list})`;
  if (type === 'conic') return `conic-gradient(from ${ang}deg${ok ? ' in oklch' : ''}, ${list})`;
  return `linear-gradient(${ok ? 'in oklch ' : ''}${ang}deg, ${list})`;
}

export interface CssToken {
  kind: 'fn' | 'color' | 'number' | 'text';
  text: string;
}
/** Splits CSS into runs the view can tint: the gradient function, colours, numbers and the rest. */
export function tokenizeGradientCss(css: string): CssToken[] {
  const out: CssToken[] = [];
  const re = /(linear-gradient|radial-gradient|conic-gradient)|(#[0-9a-fA-F]{3,8}\b)|(-?\d+(?:\.\d+)?(?:%|deg)?)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    if (m.index > last) out.push({ kind: 'text', text: css.slice(last, m.index) });
    out.push({ kind: m[1] ? 'fn' : m[2] ? 'color' : 'number', text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < css.length) out.push({ kind: 'text', text: css.slice(last) });
  return out;
}

function colourAt(stops: GradientStop[], at: number): { hex: string; a: number } {
  const s = sortedStops(stops) as [GradientStop, ...GradientStop[]];
  if (at <= s[0].at) return { hex: s[0].hex, a: s[0].a };
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1] as GradientStop;
    const b = s[i] as GradientStop;
    if (at <= b.at) {
      const t = (at - a.at) / Math.max(1, b.at - a.at);
      return { hex: rgbToHex(mixRgb(hexToRgb(a.hex) as Rgb, hexToRgb(b.hex) as Rgb, t)), a: a.a + (b.a - a.a) * t };
    }
  }
  const l = s[s.length - 1] as GradientStop;
  return { hex: l.hex, a: l.a };
}
/** A new stop at `at`, in the colour already there. */
export function stopAt(stops: GradientStop[], at: number): GradientStop {
  const c = colourAt(stops, at);
  return { id: nextStopId(), hex: c.hex, a: c.a >= 0.999 ? 1 : +c.a.toFixed(2), at: Math.round(at) };
}
/** The middle of the widest gap between stops. */
export function widestGap(stops: GradientStop[]): number {
  const s = sortedStops(stops);
  let best = 0;
  let at = 50;
  for (let i = 1; i < s.length; i++) {
    const lo = (s[i - 1] as GradientStop).at;
    const g = (s[i] as GradientStop).at - lo;
    if (g > best) {
      best = g;
      at = lo + g / 2;
    }
  }
  return at;
}
export const reverseStops = (stops: GradientStop[]): GradientStop[] => stops.map((s) => ({ ...s, at: 100 - s.at }));
export function distributeStops(stops: GradientStop[]): GradientStop[] {
  const order = sortedStops(stops);
  const pos = new Map(order.map((s, i) => [s.id, Math.round((i * 100) / Math.max(1, order.length - 1))]));
  return stops.map((s) => ({ ...s, at: pos.get(s.id) ?? s.at }));
}
/** Removes a stop (never below two) and returns the stop to select next. */
export function removeStop(stops: GradientStop[], id: number): { stops: GradientStop[]; cur: number } | null {
  if (stops.length <= 2) return null;
  const order = sortedStops(stops);
  const i = order.findIndex((s) => s.id === id);
  const next = stops.filter((s) => s.id !== id);
  const n = sortedStops(next);
  return { stops: next, cur: (n[Math.min(i, n.length - 1)] as GradientStop).id };
}
export function stopsFromColours(list: readonly string[]): GradientStop[] {
  return list.map((hex, i) => ({ id: nextStopId(), hex, a: 1, at: Math.round((i / Math.max(1, list.length - 1)) * 100) }));
}
export const moveStop = (stops: GradientStop[], id: number, at: number): GradientStop[] =>
  stops.map((s) => (s.id === id ? { ...s, at: clamp01(Math.round(at), 0, 100) } : s));
export const patchStop = (stops: GradientStop[], id: number, p: Partial<Pick<GradientStop, 'hex' | 'a' | 'at'>>): GradientStop[] =>
  stops.map((s) => (s.id === id ? { ...s, ...p } : s));

export const GRADIENT_PRESETS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['Ocean', ['#0B1F6B', '#3E6BFF', '#FF9AC4']],
  ['Sunset', ['#FF6A00', '#EE0979']],
  ['Aurora', ['#00B4DB', '#22C55E', '#FACC15']],
  ['Orchid', ['#7C4DDB', '#FF9AC4']],
  ['Dusk', ['#005CF8', '#FF8A1E']],
  ['Candy', ['#FF3D7F', '#00C2A8']],
];

/* ── "On canvas": the line across the gradient ───────────────────────── */

export interface LineGeometry {
  w: number;
  h: number;
  dx: number;
  dy: number;
  /** CSS gradient line length. */
  length: number;
  /** Half of the drawn line, px. */
  half: number;
  /** Drawn length relative to the CSS gradient line (for rescaling the CSS %). */
  scale: number;
  at: (percent: number) => [number, number];
}
/** Where the editable line sits on a w x h canvas for an angle and a length factor k (0.12-1). */
export function lineGeometry(w: number, h: number, angle: number, k: number): LineGeometry {
  const t = (angle * Math.PI) / 180;
  const dx = Math.sin(t);
  const dy = -Math.cos(t);
  const length = Math.abs(w * dx) + Math.abs(h * dy);
  const fit = Math.min(Math.abs(dx) > 1e-6 ? (w / 2 - 20) / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-6 ? (h / 2 - 20) / Math.abs(dy) : 1e9);
  const half = Math.max(24, Math.min((k * length) / 2, fit));
  return {
    w, h, dx, dy, length, half,
    scale: length ? half / (length / 2) : 1,
    at: (a) => [w / 2 + (a / 100 - 0.5) * 2 * half * dx, h / 2 + (a / 100 - 0.5) * 2 * half * dy],
  };
}
/** CSS for the canvas gradient: stop percents rescaled so the picture matches the drawn line. */
export function lineCss(stops: GradientStop[], angle: number, scale: number): string {
  return `linear-gradient(${angle}deg, ${sortedStops(stops).map((s) => `${stopCss(s)} ${Math.round(50 + (s.at - 50) * scale)}%`).join(', ')})`;
}
/** Pointer to a percent along the line. */
export function projectOnLine(g: LineGeometry, px: number, py: number): number {
  const x = px - g.w / 2;
  const y = py - g.h / 2;
  return clamp01((x * g.dx + y * g.dy) / (2 * g.half) + 0.5) * 100;
}
/** Distance of the pointer from the line, px (dragging a middle stop far off it removes it). */
export function offLine(g: LineGeometry, px: number, py: number): number {
  return Math.abs(-(px - g.w / 2) * g.dy + (py - g.h / 2) * g.dx);
}
/** Dragging an end handle: the angle it implies (Shift snaps to 15) and the length factor. */
export function endHandle(g: LineGeometry, px: number, py: number, start: boolean, snap: boolean): { angle: number; k: number } {
  const qx = clamp01(px, 20, g.w - 20);
  const qy = clamp01(py, 20, g.h - 20);
  const sg = start ? -1 : 1;
  const ux = sg * (qx - g.w / 2);
  const uy = sg * (qy - g.h / 2);
  let a = ((Math.atan2(ux, -uy) * 180) / Math.PI + 360) % 360;
  if (snap) a = Math.round(a / 15) * 15;
  const angle = wrapAngle(a);
  const g2 = lineGeometry(g.w, g.h, angle, 1);
  return { angle, k: clamp01(Math.hypot(ux, uy) / (g2.length / 2), 0.12, 1) };
}
/** Dial: pointer to angle around the dial's centre. */
export function dialAngle(dx: number, dy: number, snap: boolean): number {
  let a = (Math.atan2(dx, -dy) * 180) / Math.PI;
  a = (a + 360) % 360;
  if (snap) a = Math.round(a / 15) * 15;
  return wrapAngle(a);
}
