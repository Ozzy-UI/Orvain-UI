import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Slider } from '../Slider';

export type RangeSliderValue = [lower: number, upper: number];

/** @deprecated Use `<Slider>` with a `[lower, upper]` value: `<Slider defaultValue={[20, 80]} />`. */
export interface RangeSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Controlled `[lower, upper]` pair. Pair with `onValueChange`. */
  value?: RangeSliderValue;
  /** Uncontrolled initial range (defaults to `[min, min]`). */
  defaultValue?: RangeSliderValue;
  /** Lower bound of the input domain (default 0). */
  min?: number;
  /** Upper bound of the input domain (default 100). */
  max?: number;
  /** Native step (default 1). */
  step?: number;
  /** Minimum allowed distance between thumbs (default `step`). */
  minDistance?: number;
  /** Visible label rendered above the track (Figma "Label"). Omit for icon-only sliders. */
  label?: ReactNode;
  /** Figma "(Optional)" suffix shown next to the label. */
  optional?: boolean;
  /** Render the live range at the right of the header. Defaults to `true`. */
  showValue?: boolean;
  /** Custom formatter for the visible value (default: `${lower} – ${upper}` with thousands separators). */
  formatValue?: (range: RangeSliderValue) => string;
  /**
   * Per-thumb formatter — each thumb announces its own value
   * (`aria-valuetext`) and shows it in its tooltip (default: thousands separators).
   */
  formatThumbValue?: (value: number) => string;
  /**
   * Figma "Tooltip" boolean — value bubble above each thumb, shown while that
   * thumb is hovered, focused or dragged. Defaults to `false`.
   */
  tooltip?: boolean;
  /** Override the lower thumb's accessible name. */
  lowerAriaLabel?: string;
  /** Override the upper thumb's accessible name. */
  upperAriaLabel?: string;
  /** Disable both thumbs. */
  disabled?: boolean;
  /** Fires with the next `[lower, upper]` pair on change. */
  onValueChange?: (range: RangeSliderValue) => void;
  /** Form-name applied to both thumbs (browsers serialise both values). */
  name?: string;
  /** Optional dom id; if provided it is applied to the lower thumb. */
  id?: string;
}

/**
 * @deprecated Use `<Slider>` with a `[lower, upper]` value (same props, same pixels). Kept as a thin wrapper.
 */
export const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
  (
    {
      value,
      defaultValue,
      min = 0,
      max = 100,
      step = 1,
      optional = false,
      showValue = true,
      tooltip = false,
      disabled = false,
      formatValue,
      onValueChange,
      ...rest
    },
    ref,
  ) => (
    <Slider
      ref={ref}
      {...rest}
      {...(value !== undefined ? { value } : {})}
      defaultValue={defaultValue ?? [min, min]}
      min={min}
      max={max}
      step={step}
      optional={optional}
      showValue={showValue}
      tooltip={tooltip}
      disabled={disabled}
      {...(formatValue ? { formatValue: (v: RangeSliderValue) => formatValue(v) } : {})}
      {...(onValueChange ? { onValueChange: (v: RangeSliderValue) => onValueChange(v) } : {})}
    />
  ),
);

RangeSlider.displayName = 'RangeSlider';
