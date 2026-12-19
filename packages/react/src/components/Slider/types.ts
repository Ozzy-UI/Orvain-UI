/** A slider value: one number (one thumb) or a `[lower, upper]` pair (a range, two thumbs). */
export type SliderValue = number | SliderRange;

/** The two ends of a range slider. */
export type SliderRange = [lower: number, upper: number];

/**
 * What a slider looks like.
 * - `rail` (default): the Figma Slider / Range Slider — 6px rail, 24px ring thumb, label header,
 *   value readout and optional tooltip. With `steps` it is the Figma stepped slider (`stepStyle`).
 * - `track`: the blocks' look — 32px pill track, flat brand fill ending 4px past a 24px white knob.
 * - `slim`: the histogram look — 4px rail, 18px knobs with a hairline ring.
 * - `thin`: a thin rail edge to edge (no inset) with a ringed knob, optional ticks (`marks`) and end labels
 *   (a scrubber, a zoom control); size and colours come from `--slider-*` custom properties.
 * - `meter`: a target handle over a meter you pass as the `backdrop`: no rail or fill of its own, a 14 x 24px
 *   pill knob with a centre line, placed on the meter's own scale (0 to `max`, so `min` only limits the value).
 * - `brush`: a range drawn over the `backdrop` (e.g. daily bars): a tinted band between two handles, each a
 *   full-height line with a tall knob. Every value is a cell of the track: the lower handle sits before its cell
 *   and the upper one after it, so the band covers both ends. With `draw`, a drag across the track draws a new range.
 * - `segments`: a row of segments that is one slider (`segmentHeights` makes a staircase; `offAtMin` makes the
 *   first value all off).
 * - `fader`: a vertical column that fills from the bottom with a slim handle (aria-orientation vertical).
 */
export type SliderLook = 'rail' | 'track' | 'slim' | 'thin' | 'meter' | 'brush' | 'segments' | 'fader';

/** A labelled value on the track and thin looks (`markLabels`): a tick on the track at `value` and `label` under it. */
export interface SliderMarkLabel {
  value: number;
  label: string;
  /**
   * Segments look with `markStyle="ruler"`: the values this label names, `[from, to]`. The label then sits under a
   * bracket that spans those segments, and turns ink while the value is in it.
   */
  band?: readonly [number, number];
}

/** The stepped rail styles (Figma "Range Slider Items" Type 01 / 02 / 03). */
export type SliderStepStyle = 'dots' | 'gradient' | 'chevron';
/** Track look: marks as dots in the track (default) or a tick ruler under it. */
export type SliderMarkStyle = 'dots' | 'ruler';

/** A range's thumbs: the lower one, the upper one, or the fill band between them (dragged with `band`). */
export type SliderRangeThumb = 'lo' | 'hi' | 'band';

/** Which thumb moved: the single thumb, a range's lower or upper thumb, or the dragged fill band. */
export type SliderThumb = 'single' | SliderRangeThumb;

/** Second argument of `onValueChange` / Vue `valueChange`. */
export interface SliderChangeDetails {
  thumb: SliderThumb;
  /** 1 when the value went up, -1 when it went down. */
  dir: 1 | -1;
}
