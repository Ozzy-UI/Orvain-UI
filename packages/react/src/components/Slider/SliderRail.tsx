import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ChangeEvent,
  type KeyboardEvent,
  type CSSProperties,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { useLatest } from '../../internal/useLatest';
import styles from '@orvain/styles/components/Slider/Slider.module.css';
import type { SliderProps } from './Slider';
import { SliderFields } from './SliderFields';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

/** Keys that move a native range input. */
const VALUE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/** The rail takes every `Slider` prop but the track looks' `thumbContent` and `backdrop`. */
export type SliderRailProps = Omit<SliderProps, 'thumbContent' | 'backdrop' | 'endLabels'>;

/** The rail look with one thumb (Figma "Slider [1.0]"): a native range input over a 6px rail. */
export const SliderRail = forwardRef<HTMLInputElement, SliderRailProps>(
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
      readOnly = false,
      editable = false,
      id,
      'aria-label': ariaLabel,
      onValueChange,
      onValueCommit,
      onKeyDown,
      className,
      style,
      // Track-look and range options that the rail ignores.
      look: _look,
      largeStep: _largeStep,
      minDistance: _minDistance,
      steps: _steps,
      stepStyle: _stepStyle,
      marks: _marks,
      markLabels: _markLabels,
      markStyle: _markStyle,
      snap: _snap,
      band: _band,
      inset: _inset,
      thumbSize: _thumbSize,
      thumbWidth: _thumbWidth,
      segmentHeights: _segmentHeights,
      offAtMin: _offAtMin,
      formatThumbValue: _formatThumbValue,
      lowerAriaLabel: _lowerAriaLabel,
      upperAriaLabel: _upperAriaLabel,
      extraKey: _extraKey,
      onActiveThumbChange: _onActiveThumbChange,
      onDraggingChange: _onDraggingChange,
      iconProps: _iconProps,
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
    const inputId = id ?? `slider-${reactId}`;
    const inputRef = useRef<HTMLInputElement | null>(null);

    const [currentValue, setStored] = useControllableState<number>({
      value: value as number | undefined,
      defaultValue: (defaultValue as number | undefined) ?? min,
      name: 'Slider value',
    });
    const setValue = (next: number) => {
      if (next === currentValue) return;
      setStored(next);
      onValueChange?.(next, { thumb: 'single', dir: next > currentValue ? 1 : -1 });
    };
    const commitRef = useLatest(onValueCommit);
    // Read-only: focusable and announced, but the value never changes (disabled wins).
    const locked = readOnly && !disabled;
    const lockedRef = useLatest(locked);

    // The native `change` event fires once a drag or key press has finished.
    useEffect(() => {
      const el = inputRef.current;
      if (!el) return undefined;
      const done = () => {
        if (!lockedRef.current) commitRef.current?.(Number(el.value));
      };
      el.addEventListener('change', done);
      return () => el.removeEventListener('change', done);
    }, [commitRef, lockedRef]);

    // A controlled input: ignoring the change puts the native thumb back where the value says.
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (locked) return;
      setValue(Number(event.target.value));
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (locked && VALUE_KEYS.has(event.key)) event.preventDefault();
    };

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
          locked && styles.readOnly,
          tooltip && styles.withTooltip,
          className,
        )}
        data-readonly={locked || undefined}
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
        {/* Same track structure as the range: rail + fill divs under
            the native input, so the fill ends exactly under the thumb. */}
        <div className={styles.track}>
          <div className={styles.trackBg} />
          <div className={styles.trackFill} />
          <input
            ref={(el) => {
              inputRef.current = el;
              if (typeof ref === 'function') ref(el);
              else if (ref) ref.current = el;
            }}
            id={inputId}
            type="range"
            className={styles.input}
            min={min}
            max={max}
            step={step}
            value={currentValue}
            disabled={disabled}
            aria-readonly={locked || undefined}
            aria-label={label == null ? ariaLabel : undefined}
            aria-valuetext={formatValue ? formattedValue : undefined}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            {...rest}
          />
          {tooltip && (
            <div className={styles.tooltip} aria-hidden="true">
              {formattedValue}
            </div>
          )}
        </div>
        {editable && (
          <SliderFields
            values={[currentValue]}
            labels={[typeof label === 'string' ? label : (ariaLabel ?? '')]}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            readOnly={locked}
            onCommit={(_, n) => {
              setValue(n);
              onValueCommit?.(n);
            }}
          />
        )}
      </div>
    );
  },
);

SliderRail.displayName = 'SliderRail';
