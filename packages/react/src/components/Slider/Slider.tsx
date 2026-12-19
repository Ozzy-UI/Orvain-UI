import { forwardRef, type InputHTMLAttributes, type ReactElement, type ReactNode, type Ref, type RefAttributes } from 'react';
import type { IconProps } from '../Icon';
import type { SliderChangeDetails, SliderLook, SliderMarkLabel, SliderMarkStyle, SliderRange, SliderRangeThumb, SliderStepStyle, SliderValue } from './types';
import { SliderRail } from './SliderRail';
import { SliderRailRange } from './SliderRailRange';
import { SliderSteps } from './SliderSteps';
import { SliderTrack } from './SliderTrack';

/** Slider props; `V` is the value shape (a number, or a `[lower, upper]` pair), `SliderValue` when either. */
export interface SliderProps<V extends SliderValue = SliderValue>
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'type' | 'children' | 'min' | 'max' | 'step'
  > {
  /** Controlled value: a number is one thumb, a `[lower, upper]` pair is a range (two thumbs). Pair with `onValueChange`. */
  value?: V;
  /** Uncontrolled initial value (defaults to `min`); pass a `[lower, upper]` pair for a range. */
  defaultValue?: V;
  /** Fires with the next value (same shape as `value`) and which thumb moved in which direction. */
  onValueChange?: (value: V, details: SliderChangeDetails) => void;
  /** Fires once a press, drag or key press has finished, with the value it left. */
  onValueCommit?: (value: V) => void;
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
  /** `thin` look: `vertical` stands the rail up (the lower value at the bottom, Up / Right raise it); its box takes the height of its parent. Default `horizontal`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Discrete stops: values `min`..`max` in `step`s, 0..steps-1 by default. On the rail this is the stepped slider. */
  steps?: number | undefined;
  /** Stepped rail style (with `steps`): `dots` (default), `gradient` or `chevron`. */
  stepStyle?: SliderStepStyle | undefined;
  /** Track look: stop dots, `true` = one per step, or a count (thin look: ticks between the rail's ends). */
  marks?: boolean | number | undefined;
  /**
   * How the marks draw. `dots` (default) puts them in the track. `ruler`: on the track look a tick ruler under the
   * track, longer at each `{ value, label }` mark label, the label nearest the value in ink; on the segments look each
   * label with a `band` sits under a bracket across its segments, in ink while the value is in that band.
   */
  markStyle?: SliderMarkStyle | undefined;
  /**
   * Track, thin and segments looks, one thumb: labels under the track (segments: only `{ value, label }` entries). Strings are one label per stop (even spacing; each is a click target,
   * and on narrow cards only the current one shows). `{ value, label }` entries sit at their own value, with a tick on the
   * track there and the label under it (e.g. the plan sizes 1, 5, 25 of a seat slider); a click moves the thumb to it.
   */
  markLabels?: readonly string[] | readonly SliderMarkLabel[] | undefined;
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
  /** Track look: a knob wider than tall (a rounded tile, e.g. 48) that carries `thumbContent`. */
  thumbWidth?: number | undefined;
  /** Track looks: what sits on the knob (e.g. a riding number). */
  thumbContent?: ReactNode | undefined;
  /**
   * Track looks: drawn in the instrument box under the knobs, sharing their x mapping: `--v` (one thumb) or
   * `--lo` / `--hi` (a range) are set on the box as 0..1 fractions (e.g. histogram bars).
   */
  backdrop?: ReactNode | undefined;
  /** Segments look: one height (px) per segment, making a staircase. */
  segmentHeights?: readonly number[] | undefined;
  /**
   * Segments look: the first value (`min`) lights no segment, so N values draw N - 1 segments (0..100 in 5s is
   * 20 segments, 0 = all off). A press picks the nearest segment boundary.
   */
  offAtMin?: boolean | undefined;
  /** Thin look: what sits under the rail's two ends, spread to the edges (e.g. two spans: the first and last value). */
  endLabels?: ReactNode | undefined;
  /** Number field(s) bound to the value under the slider (Enter or blur commits, Escape puts it back). */
  editable?: boolean | undefined;
  /** Visible label above the track (Figma "Label"). Omit for icon-only sliders and name them with `aria-label`. */
  label?: ReactNode;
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
  /** Read-only: looks disabled but every thumb stays focusable and announced (`aria-readonly`); the value cannot be changed by pointer, keys or the number fields. `disabled` wins over it.
   *  @default false */
  readOnly?: boolean;
  /** Range: the lower thumb's accessible name (default "<label> minimum"). */
  lowerAriaLabel?: string | undefined;
  /** Range: the upper thumb's accessible name (default "<label> maximum"). */
  upperAriaLabel?: string | undefined;
  /** Form name: every thumb's value is serialised under it (a hidden input per thumb on the track looks). */
  name?: string;
  /** DOM id (the rail's input; a range's lower thumb gets `${id}-lower`). */
  id?: string;
  /**
   * Track looks, escape hatch for blocks: extra keys on the knob, return the next value or null
   * (e.g. `+` / `-` on a zoom slider).
   */
  extraKey?: ((key: string, value: number) => number | null) | undefined;
  /** Range on the track looks: which thumb has the focus or the pointer (`band` while the fill is dragged), or null. */
  onActiveThumbChange?: ((thumb: SliderRangeThumb | null) => void) | undefined;
  /** Track looks: a pointer drag started (true) or ended (false). */
  onDraggingChange?: ((dragging: boolean) => void) | undefined;
  /** Stepped rail: overrides forwarded to the thumb's icons. */
  iconProps?: Partial<IconProps> | undefined;
}

/** `SliderProps` with the value callbacks typed for one value shape (a number, or a range pair). */
export type SliderPropsOf<V extends SliderValue> = Omit<SliderProps<V>, 'onValueChange'> & {
  onValueChange?: (value: V, details: SliderChangeDetails & { thumb: V extends SliderRange ? SliderRangeThumb : 'single' }) => void;
} & RefAttributes<HTMLElement>;

/** `Slider` typed per value shape: callbacks get a `number` for one thumb and a `[lower, upper]` pair for a range. */
export interface SliderComponent {
  <V extends SliderValue = number>(props: SliderPropsOf<V>): ReactElement | null;
  displayName?: string | undefined;
}

/**
 * One slider for every look: a number `value` is one thumb, a `[lower, upper]` pair is a range; `steps` makes
 * discrete stops. The rail look (default) is the Figma Slider / Range Slider / stepped slider on native range
 * inputs; the track looks (`track`, `slim`, `thin`, `segments`, `fader`) run on the WAI-ARIA `role="slider"` engine the
 * slider blocks share. The ref is the rail's `<input>` for one thumb, else the root element.
 */
const SliderImpl = forwardRef<HTMLElement, SliderProps>(
  (
    {
      look = 'rail',
      optional = false,
      showValue = true,
      tooltip = false,
      disabled = false,
      readOnly = false,
      snap = false,
      band = false,
      draw = false,
      empty = false,
      editable = false,
      ...props
    },
    ref,
  ) => {
    const all = { ...props, look, optional, showValue, tooltip, disabled, readOnly: readOnly && !disabled, snap, band, draw, empty, editable };
    if (look !== 'rail') return <SliderTrack {...all} ref={ref as Ref<HTMLDivElement>} />;
    // The rail draws no knob content, backdrop or end labels (track looks only).
    const { thumbContent: _thumbContent, backdrop: _backdrop, endLabels: _endLabels, draw: _draw, stepBy: _stepBy, empty: _empty, emptyValueText: _emptyValueText, trackSize: _trackSize, ...rail } = all;
    if (props.steps != null) return <SliderSteps {...rail} ref={ref as Ref<HTMLDivElement>} />;
    if (Array.isArray(props.value ?? props.defaultValue))
      return <SliderRailRange {...rail} ref={ref as Ref<HTMLDivElement>} />;
    return <SliderRail {...rail} ref={ref as Ref<HTMLInputElement>} />;
  },
);

SliderImpl.displayName = 'Slider';

export const Slider = SliderImpl as SliderComponent;
