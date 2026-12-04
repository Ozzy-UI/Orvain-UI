import { type Rgb, contrastRatio, hexToRgb, hsvToRgb, luminance, overBackground } from './math';

export interface ContrastPoint {
  /** Saturation 0-1. */
  s: number;
  /** The brightness at which the contrast flips. */
  b: number;
  /** False where the whole column passes or fails and there is no edge. */
  real: boolean;
}
export interface ContrastMap {
  /** AA (4.5:1) edge, then AAA (7:1). */
  aa: ContrastPoint[];
  aaa: ContrastPoint[];
  /** Whether the failing zone is the bright side (a light background) or the dark side. */
  failHigh: boolean;
}

/** The AA and AAA edges across the saturation/brightness area for one hue, opacity and background. */
export function contrastMap(hue: number, alpha: number, bgHex: string): ContrastMap {
  const bc = (hexToRgb(bgHex) ?? [255, 255, 255]) as Rgb;
  const failHigh = luminance(bc) > 0.18;
  const pass = (s: number, v: number, t: number) => contrastRatio(overBackground(hsvToRgb(hue, s, v), alpha, bc), bc) >= t;
  const curve = (t: number): ContrastPoint[] => {
    const pts: ContrastPoint[] = [];
    for (let i = 0; i <= 48; i++) {
      const s = i / 48;
      const p0 = pass(s, 0, t);
      const p1 = pass(s, 1, t);
      let b: number;
      let real = true;
      if (p0 === p1) {
        real = false;
        b = p0 ? (failHigh ? 1 : 0) : failHigh ? 0 : 1;
      } else {
        let lo = 0;
        let hi = 1;
        for (let k = 0; k < 16; k++) {
          const mid = (lo + hi) / 2;
          if (pass(s, mid, t) === p0) lo = mid;
          else hi = mid;
        }
        b = (lo + hi) / 2;
      }
      pts.push({ s, b, real });
    }
    return pts;
  };
  return { aa: curve(4.5), aaa: curve(7), failHigh };
}

/** Nearest saturation/brightness of the same hue that passes AA on `bgHex`, or null when no brightness does. */
export function nearestPass(c: { h: number; s: number; v: number; a: number }, bgHex: string): { s: number; v: number } | null {
  const bc = (hexToRgb(bgHex) ?? [255, 255, 255]) as Rgb;
  let best: { s: number; v: number } | null = null;
  let bd = 9;
  for (let s = 0; s <= 1.0001; s += 0.02) {
    for (let v = 0; v <= 1.0001; v += 0.01) {
      if (contrastRatio(overBackground(hsvToRgb(c.h, s, v), c.a, bc), bc) >= 4.6) {
        const d = Math.hypot(s - c.s, v - c.v);
        if (d < bd) {
          bd = d;
          best = { s, v };
        }
      }
    }
  }
  return best;
}
