/**
 * Colour maths of the colour-picker blocks: HSV as the single source of truth,
 * parsing and printing in Hex / RGB / HSL, WCAG contrast, OKLab distance and
 * the tag tints. No DOM.
 */

export type Rgb = [number, number, number];
export type ColorFormat = 'Hex' | 'RGB' | 'HSL';
export const COLOR_FORMATS: ColorFormat[] = ['Hex', 'RGB', 'HSL'];

export interface Hsv {
  h: number;
  s: number;
  v: number;
}

export const clamp01 = (n: number, a = 0, b = 1): number => Math.min(b, Math.max(a, n));

export function hsvToRgb(h: number, s: number, v: number): Rgb {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)].map((x) => Math.round(x * 255)) as Rgb;
}

export function rgbToHsv([r0, g0, b0]: Rgb): Hsv {
  const r = r0 / 255;
  const g = g0 / 255;
  const b = b0 / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: mx ? d / mx : 0, v: mx };
}

export function hexToRgb(text: string): Rgb | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(text).trim());
  if (!m) return null;
  let x = m[1] ?? '';
  if (x.length === 3) x = [...x].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)) as Rgb;
}

export const rgbToHex = (c: Rgb): string =>
  '#' + c.map((n) => Math.round(clamp01(n, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();

function rgbToHsl([r0, g0, b0]: Rgb): [number, number, number] {
  const r = r0 / 255;
  const g = g0 / 255;
  const b = b0 / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)].map((x) => Math.round(x * 255)) as Rgb;
}

const channel = (n: number): number => {
  const x = n / 255;
  return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
export const luminance = (c: Rgb): number => 0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2]);
export const contrastRatio = (a: Rgb, b: Rgb): number => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** A colour with opacity `a` laid over `bg`. */
export const overBackground = (c: Rgb, a: number, bg: Rgb): Rgb => c.map((n, i) => n * a + (bg[i] ?? 0) * (1 - a)) as Rgb;
export const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => a.map((n, i) => n + ((b[i] ?? 0) - n) * t) as Rgb;
export const rgbCss = (c: Rgb, a = 1): string =>
  a >= 1 ? `rgb(${c.map(Math.round).join(' ')})` : `rgb(${c.map(Math.round).join(' ')} / ${+a.toFixed(2)})`;
/** Ratio printed rounded DOWN to one decimal, so 4.49 never reads as 4.5. */
export const ratioText = (r: number): string => (Math.floor(r * 10) / 10).toFixed(1);

export interface ContrastGrade {
  aa: boolean;
  aaa: boolean;
  large: boolean;
}
export const gradeContrast = (r: number): ContrastGrade => ({ aa: r >= 4.5, aaa: r >= 7, large: r >= 3 && r < 4.5 });

const lin = (n: number) => {
  const x = n / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
};
function rgbToOklab(c: Rgb): [number, number, number] {
  const r = lin(c[0]);
  const g = lin(c[1]);
  const b = lin(c[2]);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
/** Distance between two colours in OKLab, x100 (under 2 is hard to tell apart). */
export function oklabDistance(a: Rgb, b: Rgb): number {
  const x = rgbToOklab(a);
  const y = rgbToOklab(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100;
}

export function hueName(deg: number): string {
  const x = ((deg % 360) + 360) % 360;
  return x < 12 ? 'red' : x < 40 ? 'orange' : x < 66 ? 'yellow' : x < 160 ? 'green' : x < 196 ? 'cyan' : x < 256 ? 'blue' : x < 290 ? 'purple' : x < 340 ? 'pink' : 'red';
}
export const HUE_TRACK = 'linear-gradient(90deg, #f00 0%, #ff0 16.67%, #0f0 33.33%, #0ff 50%, #00f 66.67%, #f0f 83.33%, #f00 100%)';

const pctAlpha = (s: string) => {
  const t = String(s).trim();
  if (t.endsWith('%')) return clamp01(parseFloat(t) / 100);
  const n = parseFloat(t);
  return Number.isNaN(n) ? 1 : clamp01(n > 1 ? n / 100 : n);
};

export interface ParsedColor {
  rgb: Rgb;
  /** Null when the text carried no opacity. */
  a: number | null;
  /** The hue the text named, kept for greys. */
  h?: number;
}
/** Parses #RGB, #RRGGBB, #RRGGBBAA, rgb() and hsl() (comma or space form). Null when it is not a colour. */
export function parseColor(text: string): ParsedColor | null {
  const t = String(text).trim();
  let m = /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i.exec(t);
  if (m) {
    const c = [m[1], m[2], m[3]].map(Number) as Rgb;
    if (c.some((n) => n > 255)) return null;
    return { rgb: c, a: m[4] != null ? pctAlpha(m[4] ?? '') : null };
  }
  m = /^hsla?\(\s*([\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i.exec(t);
  if (m) {
    const h = Number(m[1]) % 360;
    const s = Number(m[2]);
    const l = Number(m[3]);
    if (s > 100 || l > 100) return null;
    return { rgb: hslToRgb(h, s / 100, l / 100), a: m[4] != null ? pctAlpha(m[4] ?? '') : null, h };
  }
  m = /^#?([0-9a-f]{8})$/i.exec(t);
  if (m) {
    const c = hexToRgb((m[1] ?? '').slice(0, 6));
    return c ? { rgb: c, a: parseInt((m[1] ?? '').slice(6), 16) / 255 } : null;
  }
  const c = hexToRgb(t);
  return c ? { rgb: c, a: null } : null;
}

export const COLOR_FORMAT_HINT: Record<ColorFormat, string> = {
  Hex: 'Use 3 or 6 hex digits, like #1A6EF8',
  RGB: 'Use three numbers from 0 to 255, like rgb(26 110 248)',
  HSL: 'Use hue, saturation and lightness, like hsl(217 94% 54%)',
};

export function formatColor(rgb: Rgb, f: ColorFormat): string {
  if (f === 'RGB') return `rgb(${rgb.join(' ')})`;
  if (f === 'HSL') {
    const [a, b, c] = rgbToHsl(rgb);
    return `hsl(${Math.round(a)} ${Math.round(b * 100)}% ${Math.round(c * 100)}%)`;
  }
  return rgbToHex(rgb);
}

/** Text that reads on a tint of this colour: the same hue, pushed toward `toward` until it passes 4.5:1. */
function fitInk(c: Rgb, bg: Rgb, toward: Rgb): string {
  for (let t = 0; t <= 1.0001; t += 0.04) {
    const x = mixRgb(c, toward, t);
    if (contrastRatio(x, bg) >= 4.6) return rgbToHex(x);
  }
  return rgbToHex(toward);
}

export interface TagColours {
  bg: string;
  bgDark: string;
  ink: string;
  inkDark: string;
}
/** A label's tint and its readable text, in light and dark. */
export function tagColours(hex: string): TagColours {
  const c = hexToRgb(hex) ?? [0, 0, 0];
  // The ink is fitted on the tint over the grey card fill (#f1f3f5), the
  // darkest surface a tag sits on, so it also passes there, not only on white.
  const l = overBackground(c, 0.14, [241, 243, 245]);
  // A colour as dark as the dark surface (a near-black label) would tint nothing there: lift it toward
  // white until it stands off that surface, so the chip keeps a visible fill in dark too.
  const cd = standOff(c, DARK_SURFACE, [255, 255, 255]);
  const d = overBackground(cd, 0.2, DARK_SURFACE);
  return { bg: rgbCss(c, 0.14), bgDark: rgbCss(cd, 0.2), ink: fitInk(c, l, [0, 0, 0]), inkDark: fitInk(cd, d, [255, 255, 255]) };
}

/** The dark card fill a tag sits on. */
const DARK_SURFACE: Rgb = [29, 29, 32];

/** The colour itself, or pushed toward `toward` until it reaches 3:1 against `surface`. */
function standOff(c: Rgb, surface: Rgb, toward: Rgb): Rgb {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const x = mixRgb(c, toward, t);
    if (contrastRatio(x, surface) >= 3) return x.map(Math.round) as Rgb;
  }
  return toward;
}

