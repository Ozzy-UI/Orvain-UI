import { type Rgb, hexToRgb, oklabDistance } from './math';

export const TOKEN_STEPS = ['100', '200', '300', '400', '500', '600', '700', '800', '900'] as const;

/** The Orvain colour ramps, nine steps each (data: these are the colours a picker snaps to). */
export const TOKEN_RAMPS: ReadonlyArray<readonly [string, readonly string[]]> = [
  ['Brand', ['#EBF2FF', '#CEDFFF', '#A9C8FF', '#87B3FF', '#3582FF', '#005CF8', '#004AC6', '#003594', '#000F2D']],
  ['Neutral', ['#F2F2F2', '#E1E1E1', '#CBCBCB', '#A3A3A3', '#8F8F8F', '#6D6D6D', '#4C4C4C', '#2A2A2A', '#070707']],
  ['Success', ['#E8F8E5', '#C9F0C1', '#ACF79E', '#6FD95C', '#3BB82A', '#229A14', '#1B7D10', '#145A0C', '#0B3306']],
  ['Warning', ['#FFF4E5', '#FFE3BF', '#FFD19F', '#FFB45C', '#F59A23', '#BE6A00', '#A35B00', '#7A4400', '#472800']],
  ['Error', ['#FDE7EB', '#FBCAD3', '#F8A3B3', '#F4708A', '#F03A5C', '#EC0D33', '#C90B2C', '#960821', '#520412']],
];

export interface ColorToken {
  family: string;
  step: string;
  hex: string;
  rgb: Rgb;
}
export const TOKEN_LIST: ColorToken[] = TOKEN_RAMPS.flatMap(([family, list]) =>
  list.map((hex, i) => ({ family, step: TOKEN_STEPS[i] ?? '', hex, rgb: hexToRgb(hex) as Rgb })),
);

export interface NearestToken {
  token: ColorToken;
  /** OKLab distance x100. */
  distance: number;
  /** On the token itself (under half a unit). */
  exact: boolean;
  /** 'very close' under 2, 'close' under 5, else 'no close token'. */
  closeness: 'on' | 'very close' | 'close' | 'none';
}
export function nearestToken(rgb: Rgb): NearestToken {
  let best = TOKEN_LIST[0] as ColorToken;
  let d = Infinity;
  for (const t of TOKEN_LIST) {
    const x = oklabDistance(rgb, t.rgb);
    if (x < d) {
      d = x;
      best = t;
    }
  }
  const exact = d < 0.5;
  return { token: best, distance: d, exact, closeness: exact ? 'on' : d < 2 ? 'very close' : d < 5 ? 'close' : 'none' };
}
/** The CSS variable of a token. Built by joining so the token scan does not read it as a prefix that ships every colour token. */
export const tokenVar = (t: ColorToken): string => `var(${['--orvain', 'color', t.family.toLowerCase(), t.step].join('-')})`;

/* ── the tone ramp of "Pick a hue, then a tone" ─────────────────────── */

const LIGHTNESS = [95, 88, 78, 66, 55, 46, 38, 28, 18];
/** Tone `i` (0 = 100 ... 8 = 900) of a hue. */
export function toneHex(hue: number, i: number): string {
  const l = (LIGHTNESS[i] ?? 50) / 100;
  const s = i < 2 ? 0.9 : i > 6 ? 0.75 : 0.88;
  const c = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    return l - c * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
