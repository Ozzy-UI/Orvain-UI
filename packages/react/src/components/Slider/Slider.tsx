import {
  forwardRef,
  useId,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Slider/Slider.module.css';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

export interface SliderProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'type' | 'children'
  > {
  /** Controlled value. Pair with `onValueChange`. */
  value?: number;
  /** Uncontrolled initial value (defaults to `min`). */
  defaultValue?: number;
  /** Figma min (default 0). */
  min?: number;
  /** Figma max (default 100). */
  max?: number;
  /** Native step (default 1). */
  step?: number;
  /** Visible label rendered above the track (Figma "Label"). Omit for icon-only sliders. */
  label?: ReactNode;
  /** Figma "(Optional)" suffix shown next to the label. */
  optional?: boolean;
  /** Render the live value at the right of the header (Figma "500"). Defaults to `true`. */
  showValue?: boolean;
  /** Custom formatter for the visible value (default: thousands separators, e.g. `1,000`). */
  formatValue?: (value: number) => string;
  /**
   * Figma "Tooltip" boolean — value bubble above the thumb, shown while the
   * thumb is hovered, focused or dragged. Defaults to `false`.
   */
  tooltip?: boolean;
  /** Fires with the next numeric value on change. */
  onValueChange?: (value: number) => void;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      value,
      defaultValue,
      min = 0,
      max = 100,
      step = 1,
      label,
      optional = false,
      showValue = true,
      formatValue,
      tooltip = false,
      disabled = false,
      id,
      'aria-label': ariaLabel,
      onValueChange,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
    const inputId = id ?? `slider-${reactId}`;

    const [currentValue, setValue] = useControllableState({
      value,
      defaultValue: defaultValue ?? min,
      onChange: onValueChange,
      name: 'Slider value',
    });

    const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
      setValue(Number(event.target.value));

    const range = max - min;
    const progress = range > 0 ? ((currentValue - min) / range) * 100 : 0;
    const clampedProgress = Math.max(0, Math.min(100, progress));
    const hasProgress = currentValue > min;

    const renderValue = showValue;
    const formattedValue = formatValue
      ? formatValue(currentValue)
      : numberFormat.format(currentValue);

    const rootStyle: CSSProperties = {
      ...(style ?? {}),
      ['--sld-progress' as string]: `${clampedProgress}%`,
    };

    return (
      <div
        className={clsx(
          styles.root,
          disabled && styles.disabled,
          tooltip && styles.withTooltip,
          className,
        )}
        data-progress={hasProgress ? 'positive' : 'zero'}
        // Marks the whole control (label, value readout) as inactive, not just the input.
        aria-disabled={disabled || undefined}
        style={rootStyle}
      >
        {(label != null || renderValue) && (
          <div className={styles.header}>
            {label != null && (
              <label className={styles.label} htmlFor={inputId}>
                {label}
                {optional && (
                  <>
                    {/* Real space so the accessible name reads "Label (Optional)". */}
                    <span className={styles.srOnly}> </span>
                    <span className={styles.optional}>(Optional)</span>
                  </>
                )}
              </label>
            )}
            {renderValue && (
              <span className={styles.value} aria-hidden="true">
                {formattedValue}
              </span>
            )}
          </div>
        )}
        {/* Same track structure as RangeSlider: rail + fill divs under
            the native input, so the fill ends exactly under the thumb. */}
        <div className={styles.track}>
          <div className={styles.trackBg} />
          <div className={styles.trackFill} />
          <input
            ref={ref}
            id={inputId}
            type="range"
            className={styles.input}
            min={min}
            max={max}
            step={step}
            value={currentValue}
            disabled={disabled}
            aria-label={label == null ? ariaLabel : undefined}
            aria-valuetext={formatValue ? formattedValue : undefined}
            onChange={handleChange}
            {...rest}
          />
          {tooltip && (
            <div className={styles.tooltip} aria-hidden="true">
              {formattedValue}
            </div>
          )}
        </div>
      </div>
    );
  },
);

Slider.displayName = 'Slider';
