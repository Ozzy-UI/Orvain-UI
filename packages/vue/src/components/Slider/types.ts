import type { IconProps } from '../Icon/Icon.vue';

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

/** Props of `<Slider>` (the same in React; `modelValue` / `v-model` is React's `value`). */
export interface SliderProps<V extends SliderValue = SliderValue> {
  /** Controlled value: a number is one thumb, a `[lower, upper]` pair is a range (two thumbs). Use with v-model. */
  modelValue?: V;
  /** Uncontrolled initial value (defaults to `min`); pass a `[lower, upper]` pair for a range. */
  defaultValue?: V;
  /** Lower bound (default 0). */
  min?: number;
  /** Upper bound (default 100; `min + (steps - 1) * step` with `steps`). */
  max?: number;
  /** Step between values (default 1). */
  step?: number;
  /** Page Up / Page Down and Shift+arrow step (track looks; default 10 steps). */
  largeStep?: number | undefined;
  /** Range: the least distance between the thumbs (default `step` on the rail, 0 on the track looks: knobs may meet). */
  minDistance?: number | undefined;
  /** The look: `rail` (default, Figma Slider), `track`, `slim`, `thin`, `segments`, `fader` (vertical) or `brush` (a range over a backdrop). */
  look?: SliderLook | undefined;
  /** Discrete stops: values `min`..`max` in `step`s, 0..steps-1 by default. On the rail this is the stepped slider. */
  steps?: number | undefined;
  /** Stepped rail style (with `steps`): `dots` (default), `gradient` or `chevron`. */
  stepStyle?: SliderStepStyle | undefined;
  /** Track look: stop dots, `true` = one per step, or a count (thin look: ticks between the rail's ends). */
  marks?: boolean | number | undefined;
  /**
   * Track, thin and segments looks, one thumb: labels under the track (segments: only `{ value, label }` entries). Strings are one label per stop (even spacing; each is a click target,
   * and on narrow cards only the current one shows). `{ value, label }` entries sit at their own value, with a tick on the
   * track there and the label under it (e.g. the plan sizes 1, 5, 25 of a seat slider); a click moves the thumb to it.
   */
  markLabels?: readonly string[] | readonly SliderMarkLabel[] | undefined;
  /**
   * How the marks draw. `dots` (default) puts them in the track. `ruler`: on the track look a tick ruler under the
   * track, longer at each `{ value, label }` mark label, the label nearest the value in ink; on the segments look each
   * label with a `band` sits under a bracket across its segments, in ink while the value is in that band.
   */
  markStyle?: SliderMarkStyle | undefined;
  /** Track look: a stepped knob glides between stops instead of following the pointer 1:1. */
  snap?: boolean | undefined;
  /** Range on the track looks: the fill between the knobs can be dragged (both move, keeping their distance). */
  band?: boolean | undefined;
  /** Brush look: a press away from the handles starts a new range there and a drag draws it. */
  draw?: boolean | undefined;
  /**
   * Track looks: a step function for the keys, for steps that are not one size (e.g. days: a week with Shift, a
   * month with the Page keys). Returns where `value` goes: `size` is `step` (an arrow), `shift` (Shift+arrow) or
   * `page` (Page Up / Down). Home and End keep going to the ends.
   */
  stepBy?: ((value: number, dir: 1 | -1, size: 'step' | 'shift' | 'page') => number) | undefined;
  /** `thin` look: `vertical` stands the rail up (the lower value at the bottom, Up / Right raise it); its box takes the height of its parent. Default `horizontal`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Centre-to-edge inset of the pointer mapping, in px (default 16; 10 for the fader, 4 for segments, 0 for thin). */
  inset?: number | undefined;
  /**
   * Track look, one thumb: nothing is picked yet. No knob and no fill are drawn and no number is announced (the
   * thumb's aria-valuetext is `emptyValueText`); the first press or key picks and reports it, even at `min`.
   * Keep it set until the first value change.
   */
  empty?: boolean | undefined;
  /** What a screen reader hears while `empty` (e.g. "Nothing picked yet"); pass it with `empty`. Without it the thumb's name stands in. */
  emptyValueText?: string | undefined;
  /** Track look, one thumb: the track's height in px (default 32). The knob keeps its 4px inset: 40 gives a 32px knob. */
  trackSize?: number | undefined;
  /** Track looks: knob diameter in px (24 on the track, 18 on the slim and thin rails). */
  thumbSize?: number | undefined;
  /** Track look: a knob wider than tall (a rounded tile, e.g. 48) that carries the `thumbContent` slot. */
  thumbWidth?: number | undefined;
  /** Segments look: one height (px) per segment, making a staircase. */
  segmentHeights?: readonly number[] | undefined;
  /**
   * Segments look: the first value (`min`) lights no segment, so N values draw N - 1 segments (0..100 in 5s is
   * 20 segments, 0 = all off). A press picks the nearest segment boundary.
   */
  offAtMin?: boolean | undefined;
  /** Number field(s) bound to the value under the slider (Enter or blur commits, Escape puts it back). */
  editable?: boolean | undefined;
  /** Visible label above the track (Figma "Label"); the `label` slot overrides it. Omit and use `aria-label` for icon-only sliders. */
  label?: string;
  /** Figma "(Optional)" suffix shown next to the label. */
  optional?: boolean;
  /** Render the live value at the right of the header. Defaults to `true` (track looks: only with a `label`). */
  showValue?: boolean;
  /** Formats the visible value and, for one thumb, its aria-valuetext (receives the value in its shape). */
  formatValue?: (value: V) => string;
  /** Per-thumb text: each thumb's aria-valuetext and tooltip (default: thousands separators). */
  formatThumbValue?: (value: number) => string;
  /** Rail look: value bubble above the thumb while it is hovered, focused or dragged. */
  tooltip?: boolean;
  /** Disable every thumb. */
  disabled?: boolean;
  /** Read-only: looks disabled but every thumb stays focusable and announced (`aria-readonly`); the value cannot be changed by pointer, keys or the number fields. `disabled` wins over it. */
  readOnly?: boolean;
  /** Range: the lower thumb's accessible name (default "<label> minimum"). */
  lowerAriaLabel?: string | undefined;
  /** Range: the upper thumb's accessible name (default "<label> maximum"). */
  upperAriaLabel?: string | undefined;
  /** Form name: every thumb's value is serialised under it (a hidden input per thumb on the track looks). */
  name?: string;
  /** DOM id (the rail's input; a range's lower thumb gets `${id}-lower`). */
  id?: string;
  /** Track looks, escape hatch for blocks: extra keys on the knob, return the next value or null. */
  extraKey?: ((key: string, value: number) => number | null) | undefined;
  /** Stepped rail: overrides forwarded to the thumb's icons. */
  iconProps?: Partial<IconProps> | undefined;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
}

/** Events of `<Slider>` (React: `onValueChange`, `onValueCommit`, `onActiveThumbChange`, `onDraggingChange`). */
export interface SliderEmits<V extends SliderValue = SliderValue> {
  'update:modelValue': [value: V];
  valueChange: [value: V, details: SliderChangeDetails];
  valueCommit: [value: V];
  activeThumbChange: [thumb: SliderRangeThumb | null];
  draggingChange: [dragging: boolean];
}
