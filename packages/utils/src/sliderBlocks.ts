/**
 * Model of the slider blocks (budget range, skill levels, stepped, gradient, paddle, option sliders): the value
 * maths, the APG slider keys, the two-knob range rules and the home-price data behind the histogram. Framework-free
 * and markup-free; the React and Vue views own every element.
 */
import { clamp } from './helpers';
import { snapSliderValue } from './slider';

/** Where a knob's centre sits at its ends, in px from the track's edge (24px knob at a 4px inset on a 32px track). */
export const SLIDER_INSET = 16;

/** 0 to 1 position of `value` between `min` and `max`. */
export function sliderFraction(value: number, min: number, max: number): number {
  return max > min ? clamp((value - min) / (max - min), 0, 1) : 0;
}

/** The value (snapped to `step`) at 0..1 position `f`. */
export function sliderValueAtFraction(f: number, min: number, max: number, step: number): number {
  return snapSliderValue(min + clamp(f, 0, 1) * (max - min), min, max, step);
}

/** 0..1 position of a pointer along a track, with `inset` px of the track not counted at each end. */
export function trackFraction(pos: number, start: number, size: number, inset: number, reverse = false): number {
  const span = size - 2 * inset;
  if (span <= 0) return 0;
  const raw = reverse ? (start + size - pos - inset) / span : (pos - start - inset) / span;
  return clamp(raw, 0, 1);
}

/** Index of the segment under a pointer when `count` equal segments fill the track. */
export function segmentAtFraction(f: number, count: number): number {
  return clamp(Math.floor(clamp(f, 0, 1) * count), 0, count - 1);
}

export interface SliderKeyRules {
  min: number;
  max: number;
  step: number;
  /** Page Up / Page Down and Shift+arrow size. */
  page?: number | undefined;
  /** Lowest value this knob may take (a range's high knob can't pass its partner). */
  lo?: number | undefined;
  hi?: number | undefined;
}

/** APG slider keys: arrows ±step (Shift ±page), Page Up/Down ±page, Home/End to the ends. Null for any other key. */
export function sliderStepKey(key: string, shift: boolean, value: number, r: SliderKeyRules): number | null {
  const lo = r.lo ?? r.min;
  const hi = r.hi ?? r.max;
  const big = r.page ?? r.step * 10;
  let next: number;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      next = value + (shift ? big : r.step);
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      next = value - (shift ? big : r.step);
      break;
    case 'PageUp':
      next = value + big;
      break;
    case 'PageDown':
      next = value - big;
      break;
    case 'Home':
      next = lo;
      break;
    case 'End':
      next = hi;
      break;
    default:
      return null;
  }
  return clamp(snapSliderValue(next, r.min, r.max, r.step), lo, hi);
}

export type RangeKnob = 'lo' | 'hi' | 'band';

/** Which knob a press at `value` grabs: the knob itself, the band between them, or the nearer knob. */
export function rangeGrab(value: number, lo: number, hi: number, onKnob: 'lo' | 'hi' | null, onBand: boolean): { which: RangeKnob; grab: number } {
  if (onKnob) return { which: onKnob, grab: value - (onKnob === 'lo' ? lo : hi) };
  if (onBand) return { which: 'band', grab: value - lo };
  const dl = Math.abs(value - lo);
  const dh = Math.abs(value - hi);
  const which = dl < dh ? 'lo' : dh < dl ? 'hi' : value < lo ? 'lo' : 'hi';
  return { which, grab: 0 };
}

/** The range after dragging `which` to `value`: a knob stops at its partner, the band keeps its width. */
export function rangeDrag(which: RangeKnob, value: number, grab: number, lo: number, hi: number, min: number, max: number, step: number): [number, number] {
  const snap = (v: number) => clamp(Math.round(v / step) * step, min, max);
  if (which === 'lo') return [Math.min(snap(value - grab), hi), hi];
  if (which === 'hi') return [lo, Math.max(snap(value - grab), lo)];
  const width = hi - lo;
  const start = clamp(snap(value - grab), min, max - width);
  return [start, start + width];
}

/** A typed amount snapped to the step: digits only. Null when there are none. */
export function parseAmount(text: string, step = 1): number | null {
  const n = parseInt(text.replace(/\D/g, ''), 10);
  return Number.isNaN(n) ? null : Math.round(n / step) * step;
}

/** "$1,500". */
export function moneyText(n: number, symbol = '$'): string {
  return symbol + Math.round(n).toLocaleString('en-US');
}

/** A deterministic spread of prices: most near the middle, a long tail up (the demo behind the histogram). */
export function homePrices(min: number, max: number, count = 342): number[] {
  let s = 11;
  const r = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const g = (r() + r() + r() + r() - 2) / 2;
    const f = 0.4 + g * 0.5 + (r() < 0.12 ? r() * 0.45 : 0);
    out.push(min + clamp(f, 0, 1) * (max - min));
  }
  return out;
}

/** How many of `values` fall into each of `bins` equal slices of [min, max]. */
export function binValues(values: readonly number[], min: number, max: number, bins: number): number[] {
  const out = Array<number>(bins).fill(0);
  for (const v of values) {
    const i = Math.min(bins - 1, Math.max(0, Math.floor(sliderFraction(v, min, max) * bins)));
    out[i] = (out[i] ?? 0) + 1;
  }
  return out;
}

export function countBetween(values: readonly number[], lo: number, hi: number): number {
  let n = 0;
  for (const v of values) if (v >= lo && v <= hi) n++;
  return n;
}

/** The bin a knob at `value` sits on; a high knob that sits exactly on an edge belongs to the bin before it. */
export function binOfValue(value: number, min: number, max: number, bins: number, high = false): number {
  return clamp(Math.floor(sliderFraction(value, min, max) * bins - (high ? 1e-6 : 0)), 0, bins - 1);
}

/** The span a bin covers. */
export function binSpan(index: number, min: number, max: number, bins: number): [number, number] {
  const w = (max - min) / bins;
  return [min + index * w, min + (index + 1) * w];
}

/** Bar heights in px for the histogram: the tallest is `tall`, none is under `floor`. */
export function barHeights(counts: readonly number[], tall: number, floor = 2): number[] {
  const mx = Math.max(1, ...counts);
  return counts.map((c) => Math.max(floor, Math.round((c / mx) * tall)));
}

/** Average of 1-based levels, one decimal ("3.0"). */
export function averageLevel(levels: readonly number[]): string {
  if (!levels.length) return '0.0';
  return (levels.reduce((a, v) => a + v + 1, 0) / levels.length).toFixed(1);
}

/** The next index on a wrapping list (radio groups, tabs). */
export function wrapStop(i: number, delta: number, length: number): number {
  return (i + delta + length) % length;
}

/** Share of each active item, in whole percent, so the shares of a group read as a split of 100. */
export function shareOf(hours: number, total: number): number {
  return total > 0 ? Math.round((hours / total) * 100) : 0;
}

/** One skill the skill-level blocks rate: `level` is a 0-based index into the scale's names. */
export interface SkillItem {
  key: string;
  name: string;
  description: string;
  level: number;
}

/** One stop of a stepped slider: its name, a line of detail and the facts that change with it. */
export interface SteppedStop {
  name: string;
  /** A one-line summary shown under the slider. */
  detail?: string | undefined;
  /** Short facts (label, value) shown as a row; numeric values roll. */
  facts?: readonly { label: string; value: string; unit?: string | undefined }[] | undefined;
  /** A longer sentence that slides in with the stop. */
  line?: string | undefined;
}

/** One option of an option slider: a name, what it covers and its own 0-based level. */
export interface OptionItem {
  key: string;
  name: string;
  /** Short name for tight places (the capsule, the legend). */
  short?: string | undefined;
  description: string;
  level: number;
  /** Hours (the weighted slider). */
  hours?: number | undefined;
  /** One sentence per level. */
  notes?: readonly string[] | undefined;
}

export interface PaddleBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * The viewport frame the paddle slider draws on the minimap: the whole artboard when zoomed out to "fit", a window
 * that shrinks as the scale grows (full size at `fitScale` percent), kept inside the artboard.
 */
export function paddleViewport(art: PaddleBox, scale: number, fit: boolean, fitScale = 40): PaddleBox {
  const k = Math.min(1, fitScale / scale);
  const pad = fit ? 6 : 0;
  const width = art.width * k + pad * 2;
  const height = art.height * k + pad * 2;
  const cx = clamp(art.left + art.width * 0.5, art.left + width / 2 - pad, art.left + art.width - width / 2 + pad);
  const cy = clamp(art.top + art.height * 0.32, art.top + height / 2 - pad, art.top + art.height - height / 2 + pad);
  return { left: cx - width / 2, top: cy - height / 2, width, height };
}
