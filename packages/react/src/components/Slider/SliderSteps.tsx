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
import { IconBase } from '../Icon/IconBase';
import { iconKbdChevronLeft, iconKbdChevronRight, iconSliderGrip } from '@orvain/icons';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import stepStyles from '@orvain/styles/components/Slider/SliderSteps.module.css';
import railStyles from '@orvain/styles/components/Slider/Slider.module.css';
import { useLatest } from '../../internal/useLatest';
import type { SliderProps } from './Slider';
import { SliderFields } from './SliderFields';

/** The rail takes every `Slider` prop but the track looks' `thumbContent` and `backdrop`. */
export type SliderStepsProps = Omit<SliderProps, 'thumbContent' | 'backdrop' | 'endLabels'>;


/** Keys that move a native range input. */
const VALUE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

/**
 * The rail look with discrete stops (Figma "Range Slider Items"): a 32px track, a native range input from
 * `min` to `max` (0..steps-1 by default) and the `stepStyle` dots / gradient / chevron thumb.
 */
export const SliderSteps = forwardRef<HTMLDivElement, SliderStepsProps>(
  (
    {
      stepStyle: variant = 'dots',
      steps = 5,
      min: minProp,
      max: maxProp,
      step: stepProp,
      value,
      defaultValue,
      disabled = false,
      readOnly = false,
      label,
      optional = false,
      showValue = true,
      formatValue,
      editable = false,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      onValueChange,
      onValueCommit,
      name,
      id,
      className,
      style,
      iconProps,
      // Track-look, range and rail-tooltip options that the stepped rail ignores.
      look: _look,
      largeStep: _largeStep,
      minDistance: _minDistance,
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
      tooltip: _tooltip,
      lowerAriaLabel: _lowerAriaLabel,
      upperAriaLabel: _upperAriaLabel,
      extraKey: _extraKey,
      onActiveThumbChange: _onActiveThumbChange,
      onDraggingChange: _onDraggingChange,
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
    // Read-only: focusable and announced, but the value never changes (disabled wins).
    const locked = readOnly && !disabled;
    const lockedRef = useRef(locked);
    lockedRef.current = locked;
    const inputId = id ?? `stepped-slider-${reactId}`;

    const t = useMessages(enCommon);
    const safeSteps = Math.max(2, Math.floor(steps));
    // Stop i of `steps` is min + i * step; by default the stops are 0..steps-1.
    const step = stepProp ?? 1;
    const min = minProp ?? 0;
    const max = maxProp ?? min + (safeSteps - 1) * step;
    const inputRef = useRef<HTMLInputElement>(null);

    const [stored, store] = useControllableState<number>({
      value: value as number | undefined,
      defaultValue: (defaultValue as number | undefined) ?? min,
      name: 'Slider steps value',
    });
    const current = clamp(stored, min, max);
    const setValue = (next: number) => {
      if (next === current) return;
      store(next);
      onValueChange?.(next, { thumb: 'single', dir: next > current ? 1 : -1 });
    };
    const commitRef = useLatest(onValueCommit);
    // The native `change` event fires once a drag or key press has finished.
    useEffect(() => {
      const el = inputRef.current;
      if (!el) return undefined;
      const done = () => {
        if (!lockedRef.current) commitRef.current?.(Number(el.value));
      };
      el.addEventListener('change', done);
      return () => el.removeEventListener('change', done);
    }, [commitRef]);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (locked) return;
      setValue(clamp(Number(event.target.value), min, max));
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (locked && VALUE_KEYS.has(event.key)) event.preventDefault();
    };

    const index = Math.round((current - min) / step);
    const last = Math.max(1, Math.round((max - min) / step));
    const pos = index / last;
    const stateName: 'empty' | 'entry' | 'half' | 'full' =
      index === 0
        ? 'empty'
        : index >= last
          ? 'full'
          : pos < 0.5
            ? 'entry'
            : 'half';

    const rootStyle: CSSProperties = {
      ...(style ?? {}),
      ['--ss-pos' as string]: String(pos),
      ['--ss-steps' as string]: String(safeSteps),
    };

    const showDots = variant !== 'gradient';
    // Figma Cuts: Type 01 draws one dot per step; Type 03 always draws three
    // (start / middle / end). Fractions along the dot row (0..1).
    const dotFractions =
      variant === 'chevron'
        ? [0, 0.5, 1]
        : Array.from({ length: last + 1 }, (_, i) => i / last);
    const variantClass =
      variant === 'gradient'
        ? stepStyles.variantGradient
        : variant === 'chevron'
          ? stepStyles.variantChevron
          : undefined;

    const withHeader = label != null;
    const wrapped = withHeader || editable;
    const labelId = `${inputId}-label`;
    const stepped = (
      <div
        ref={wrapped ? undefined : ref}
        className={clsx(
          stepStyles.root,
          variantClass,
          disabled && stepStyles.disabled,
          locked && stepStyles.readOnly,
          !wrapped && className,
        )}
        data-readonly={locked || undefined}
        data-variant={variant}
        data-state={stateName}
        data-value={index === 0 ? 'zero' : 'positive'}
        style={wrapped ? { ['--ss-pos' as string]: String(pos), ['--ss-steps' as string]: String(safeSteps) } : rootStyle}
        {...(wrapped ? {} : rest)}
      >
        <div className={stepStyles.track}>
          <div className={stepStyles.trackFill} />
          {showDots && (
            <div className={stepStyles.dots} aria-hidden="true">
              {dotFractions.map((f, i) => (
                <span
                  key={i}
                  className={stepStyles.dot}
                  data-on={f <= pos ? 'true' : undefined}
                />
              ))}
            </div>
          )}
        </div>

        <div className={stepStyles.thumb} aria-hidden="true">
          {variant === 'gradient' && (
            <span className={stepStyles.thumbIcon}>
              <IconBase icon={iconSliderGrip} size={16} {...iconProps} />
            </span>
          )}
          {variant === 'chevron' && (
            <span className={stepStyles.thumbIcon}>
              {/* Figma Icons/arrow-left|right: 14px, 1px stroke (16-grid glyph → 16/14). */}
              <IconBase icon={iconKbdChevronLeft} size={14} strokeWidth={16 / 14} {...iconProps} />
              <IconBase icon={iconKbdChevronRight} size={14} strokeWidth={16 / 14} {...iconProps} />
            </span>
          )}
        </div>

        <input
          id={inputId}
          type="range"
          className={stepStyles.input}
          ref={inputRef}
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          name={name}
          aria-readonly={locked || undefined}
          aria-label={withHeader ? undefined : ariaLabel}
          aria-labelledby={withHeader ? labelId : ariaLabelledby}
          aria-valuetext={formatValue ? formatValue(current) : t('common.stepOf', { current: index + 1, total: last + 1 })}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
      </div>
    );
    const fields = editable ? (
      <SliderFields
        values={[current]}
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
    ) : null;
    if (!wrapped) return stepped;
    // A label (or editable fields) wraps the stepped track in the rail's header column.
    return (
      <div
        ref={ref}
        className={clsx(railStyles.root, disabled && railStyles.disabled, locked && railStyles.readOnly, className)}
        data-readonly={locked || undefined}
        aria-disabled={disabled || undefined}
        style={style}
        {...rest}
      >
        {withHeader && (
          <div className={railStyles.header}>
            <span className={railStyles.label} id={labelId}>
              {label}
              {optional && (
                <>
                  <span className={railStyles.srOnly}> </span>
                  <span className={railStyles.optional}>(Optional)</span>
                </>
              )}
            </span>
            {showValue && (
              <span className={railStyles.value} aria-hidden="true">
                {formatValue ? formatValue(current) : index + 1}
              </span>
            )}
          </div>
        )}
        {stepped}
        {fields}
      </div>
    );
  },
);

SliderSteps.displayName = 'SliderSteps';
