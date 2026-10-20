/* ============================================================
   ColorPicker — colour maths (component-local).

   The picker keeps ONE source of truth as HSVA — hue 0–360°, saturation /
   value / alpha 0–1 — and derives everything else from it: the spectrum
   handle (x = s, y = 1 − v), the hue + opacity thumbs, the hex/RGB/CSS
   input text and the selected recently-used swatch. HSV (not hex) is the
   state so dragging the field to grey/black never loses the hue.
   ============================================================ */

import type { ColorInputFormat } from '../ColorValueInput/ColorValueInput.vue';

export interface Hsva {
  /** Hue in degrees, 0–360. */
  h: number;
  /** Saturation, 0–1. */
  s: number;
  /** Value (brightness), 0–1. */
  v: number;
  /** Alpha, 0–1. */
  a: number;
}

/** A parsed colour string — `a` is undefined when the text carried no alpha. */
export type ParsedColor = Omit<Hsva, 'a'> & { a: number | undefined };

type Rgb = [number, number, number];

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

export function hsvToRgb(h: number, s: number, v: number): Rgb {
  const f = (n: number): number => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return [f(5), f(3), f(1)];
}

export function rgbToHsv(r: number, g: number, b: number): Omit<Hsva, 'a'> {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const d = max - Math.min(rn, gn, bn);
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

const hex2 = (n: number): string => n.toString(16).padStart(2, '0').toUpperCase();

/** `#RRGGBB` — the opaque colour (alpha ignored). Used for swatch matching,
 *  the spectrum handle and the opacity-track end colour. */
export function toHex6(c: Hsva): string {
  const [r, g, b] = hsvToRgb(c.h, c.s, c.v);
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

/** Public value — `#RRGGBB`, or `#RRGGBBAA` when the colour is translucent. */
export function toHex(c: Hsva): string {
  const alpha = Math.round(c.a * 255);
  return alpha >= 255 ? toHex6(c) : `${toHex6(c)}${hex2(alpha)}`;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Text shown in the value input for the selected format. */
export function formatColor(c: Hsva, format: ColorInputFormat): string {
  const [r, g, b] = hsvToRgb(c.h, c.s, c.v);
  if (format === 'RGB') return `${r}, ${g}, ${b}`;
  if (format === 'CSS') return `rgba(${r}, ${g}, ${b}, ${round2(c.a)})`;
  return toHex(c);
}

const HEX_RE = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FN_RE = /^rgba?\s*\((.*)\)$/i;

/**
 * Parses `#RGB[A]` / `#RRGGBB[AA]`, `rgb()/rgba()` and a bare `r, g, b[, a]`
 * list (any format is accepted in any mode). Returns `null` when invalid.
 */
export function parseColor(input: string): ParsedColor | null {
  const text = input.trim();

  const hex = HEX_RE.exec(text);
  if (hex) {
    let body = hex[1]!;
    if (body.length <= 4) body = [...body].map((ch) => ch + ch).join('');
    const n = (i: number): number => parseInt(body.slice(i, i + 2), 16);
    return { ...rgbToHsv(n(0), n(2), n(4)), a: body.length === 8 ? n(6) / 255 : undefined };
  }

  const inner = FN_RE.exec(text)?.[1] ?? text;
  const parts = inner.split(/[\s,/]+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) return null;

  const channels = parts.slice(0, 3).map(Number);
  if (channels.some((c) => !Number.isFinite(c) || c < 0 || c > 255)) return null;

  let a: number | undefined;
  if (parts[3] !== undefined) {
    const raw = parts[3];
    a = raw.endsWith('%') ? Number(raw.slice(0, -1)) / 100 : Number(raw);
    if (!Number.isFinite(a) || a < 0 || a > 1) return null;
  }

  const [r, g, b] = channels.map(Math.round) as Rgb;
  return { ...rgbToHsv(r, g, b), a };
}

/** Parses a colour, filling a missing alpha with `fallbackAlpha`. */
export function toHsva(input: string, fallbackAlpha = 1): Hsva | null {
  const parsed = parseColor(input);
  return parsed ? { ...parsed, a: clamp01(parsed.a ?? fallbackAlpha) } : null;
}

/** WCAG contrast readout of the colour (website chip): against white or black,
 *  whichever reads better, with its level. */
export function contrastReadout(c: Hsva): { ratio: number; level: 'AAA' | 'AA' | 'AA large' | 'Fail'; on: 'white' | 'black' } {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = hsvToRgb(c.h, c.s, c.v);
  const l = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const onWhite = 1.05 / (l + 0.05);
  const onBlack = (l + 0.05) / 0.05;
  const on = onWhite >= onBlack ? 'white' : 'black';
  const exact = Math.max(onWhite, onBlack);
  const level = exact >= 7 ? 'AAA' : exact >= 4.5 ? 'AA' : exact >= 3 ? 'AA large' : 'Fail';
  return { ratio: Math.round(exact * 10) / 10, level, on };
}
