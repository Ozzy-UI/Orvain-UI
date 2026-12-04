/**
 * State and keyboard models of the colour-picker blocks. Framework-free:
 * React and Vue each hold the state and call these pure functions, so both
 * views behave the same. No markup is built here.
 */
import {
  type ColorFormat,
  type Rgb,
  clamp01,
  formatColor,
  hexToRgb,
  hsvToRgb,
  rgbCss,
  rgbToHex,
  rgbToHsv,
} from './math';

/** One colour: hue 0-360, saturation, brightness and opacity 0-1. HSV is the state so greys keep their hue. */
export interface Hsva {
  h: number;
  s: number;
  v: number;
  a: number;
}

export function colorFromHex(hex: string, a = 1): Hsva {
  const rgb = hexToRgb(hex) ?? [0, 0, 0];
  return { ...rgbToHsv(rgb), a };
}
export const hsvaRgb = (c: Hsva): Rgb => hsvToRgb(c.h, c.s, c.v);
export const hsvaHex = (c: Hsva): string => rgbToHex(hsvaRgb(c));
export const hsvaCss = (c: Hsva, a: number = c.a): string => rgbCss(hsvaRgb(c), a);
export const hsvaText = (c: Hsva, f: ColorFormat): string => formatColor(hsvaRgb(c), f);

/** Replaces the colour by an RGB value; a grey or black keeps the old hue (or `hue` when the text named one). */
export function hsvaWithRgb(c: Hsva, rgb: Rgb, a: number | null, hue?: number): Hsva {
  const x = rgbToHsv(rgb);
  let h = x.h;
  let s = x.s;
  if (x.s === 0 || x.v === 0) h = hue ?? c.h;
  else if (hue != null) h = hue;
  if (x.v === 0) s = c.s;
  return { h, s, v: x.v, a: a != null ? a : c.a };
}
export function hsvaWithHex(c: Hsva, hex: string, a: number | null = null): Hsva {
  const rgb = hexToRgb(hex);
  return rgb ? hsvaWithRgb(c, rgb, a) : c;
}
/** True when two colours print as the same hex and opacity (within a percent). */
export const hsvaSame = (c: Hsva, hex: string, a = 1): boolean => hsvaHex(c).toUpperCase() === hex.toUpperCase() && Math.abs(c.a - a) < 0.02;

/* ── keyboard models ─────────────────────────────────────────────────── */

export interface TrackKeyOptions {
  min: number;
  max: number;
  step?: number;
  big?: number;
}
/** APG slider keys. Returns the new value, or null when the key is not one the slider handles. */
export function trackKeyValue(key: string, shift: boolean, v: number, o: TrackKeyOptions): number | null {
  const step = o.step ?? 1;
  const big = o.big ?? 10;
  let n: number;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      n = v + (shift ? big : step);
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      n = v - (shift ? big : step);
      break;
    case 'PageUp':
      n = v + big;
      break;
    case 'PageDown':
      n = v - big;
      break;
    case 'Home':
      n = o.min;
      break;
    case 'End':
      n = o.max;
      break;
    default:
      return null;
  }
  return clamp01(Math.round(n / step) * step, o.min, o.max);
}

export type AreaAxis = 'x' | 'y';
/** Keys of the 2D area (x = saturation, y = brightness). */
export function areaKeyStep(key: string, shift: boolean, c: Pick<Hsva, 's' | 'v'>): { s: number; v: number; axis: AreaAxis } | null {
  const st = shift ? 0.1 : 0.01;
  let { s, v } = c;
  let axis: AreaAxis;
  switch (key) {
    case 'ArrowLeft': s -= st; axis = 'x'; break;
    case 'ArrowRight': s += st; axis = 'x'; break;
    case 'ArrowUp': v += st; axis = 'y'; break;
    case 'ArrowDown': v -= st; axis = 'y'; break;
    case 'PageUp': v += 0.1; axis = 'y'; break;
    case 'PageDown': v -= 0.1; axis = 'y'; break;
    case 'Home': s = 0; axis = 'x'; break;
    case 'End': s = 1; axis = 'x'; break;
    default: return null;
  }
  return { s: clamp01(s), v: clamp01(v), axis };
}
/** Pointer position inside the area (10px inset keeps the handle whole) to saturation and brightness. */
export function areaPoint(x: number, y: number, w: number, h: number, inset = 10): { s: number; v: number } {
  return { s: clamp01((x - inset) / (w - 2 * inset)), v: 1 - clamp01((y - inset) / (h - 2 * inset)) };
}

/** Roving radio-group / grid walk. Returns the next index or null for other keys. */
export function walkIndex(key: string, i: number, n: number, o: { cols?: number; wrap?: boolean } = {}): number | null {
  const wrap = o.wrap ?? true;
  const go = (j: number) => (wrap ? (j + n) % n : Math.max(0, Math.min(n - 1, j)));
  switch (key) {
    case 'ArrowRight': return go(i + 1);
    case 'ArrowLeft': return go(i - 1);
    case 'ArrowDown': return go(i + (o.cols ?? 1));
    case 'ArrowUp': return go(i - (o.cols ?? 1));
    case 'Home': return 0;
    case 'End': return n - 1;
    default: return null;
  }
}

/** Opacity typed or stepped in a percent field. */
export function stepPercent(key: string, shift: boolean, pct: number): number | null {
  if (key !== 'ArrowUp' && key !== 'ArrowDown') return null;
  return clamp01(Math.round(pct) + (key === 'ArrowUp' ? 1 : -1) * (shift ? 10 : 1), 0, 100);
}

/* ── backgrounds the contrast checks run against ─────────────────────── */

export interface ContrastBackground {
  name: string;
  hex: string;
}
export const CONTRAST_BACKGROUNDS: ContrastBackground[] = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Paper', hex: '#F6F6F7' },
  { name: 'Ink', hex: '#141416' },
  { name: 'Brand', hex: '#005CF8' },
];

/** Opacity as stored on a saved colour: omitted when full. */
export const roundAlpha = (a: number): number | undefined => (a < 1 ? +a.toFixed(2) : undefined);
