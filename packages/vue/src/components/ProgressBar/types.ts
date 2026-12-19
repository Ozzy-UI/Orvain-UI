import type { ChartPaint } from '@orvain/utils';

/** Fill colour by meaning (default `brand`); `ink` paints the primary content colour. */
export type ProgressIntent = 'brand' | 'success' | 'warning' | 'error' | 'neutral' | 'ink';
/** How `segments` are drawn: short dashes (default) or narrow upright ticks (a tick meter). */
export type ProgressBarSegmentShape = 'dash' | 'tick';
/** Look of the unfilled part: the flat track (default, `solid`) or fine diagonal stripes (`striped`). */
export type ProgressBarRemainderStyle = 'solid' | 'striped';
/** Bar thickness: `xs` 4px, `sm` 6px, `md` 10px (ticks 12 / 20 / 28px tall), or `2` / `3` / `8` / `24` px. Unset keeps the defaults. */
export type ProgressBarSize = 'xs' | 'sm' | 'md' | '2' | '3' | '8' | '24';
/** Track tone: `light` (default, 6% ink) or `soft` (8% ink). */
export type ProgressBarTrack = 'light' | 'soft';

/** A colour step: from `value` up, the fill takes `color` (e.g. a low reading in red). */
export interface ProgressBarThreshold {
  value: number;
  color: ChartPaint;
}
/** Accessible role: `progressbar` (default, a task advancing) or `meter` (a reading in a known range). */
export type ProgressBarRole = 'progressbar' | 'meter';
/** Timer mode direction: `down` empties the full bar (default), `up` fills the empty one. */
export type ProgressBarTimerDirection = 'down' | 'up';
/** Where values sit along the track: `linear` (default) or `log` (keeps small values apart on a long scale). */
export type ProgressBarScale = 'linear' | 'log';

/** One part of a stacked fill (`values`). */
export interface ProgressBarValue {
  /** The part's size along `[0, max]`. */
  value: number;
  /** The part's colour: a chart colour or a `var(--…)` paint. Wins over `intent`. */
  color?: ChartPaint | undefined;
  /** The part's colour by meaning. Unset (and no `color`) = the bar's fill colour. */
  intent?: ProgressIntent | undefined;
  /** Names the part in the bar's value text ("Photos 30%"). */
  label?: string | undefined;
  /** Class on the part (for a block's own look). */
  className?: string | undefined;
  /**
   * How far this part's own work has run, 0 to 1: the part keeps a pale track in its own colour
   * (`--progress-bar-part-track`) and fills from its start (a file being uploaded inside a quota).
   */
  fill?: number | undefined;
}

/** Look of the `ghost` preview: a pale fill (`soft`, default) or diagonal stripes (`striped`). */
export type ProgressBarGhostStyle = 'soft' | 'striped' | 'line';
/** Look of the `mark`: a small ringed `tick` (default), a `dotted` line across the bar or a hollow `ring` dot. */
export type ProgressBarMarkStyle = 'tick' | 'dotted' | 'ring';
