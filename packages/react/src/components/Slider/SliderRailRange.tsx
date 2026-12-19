import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { useLatest } from '../../internal/useLatest';
import rangeStyles from '@orvain/styles/components/Slider/SliderRange.module.css';
import type { SliderProps } from './Slider';
import type { SliderRange, SliderThumb } from './types';
import { SliderFields } from './SliderFields';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

/** Keys that move a native range input. */
const VALUE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/** The rail takes every `Slider` prop but the track looks' `thumbContent` and `backdrop`. */
export type SliderRailRangeProps = Omit<SliderProps, 'thumbContent' | 'backdrop' | 'endLabels'>;

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

function toPercent(value: number, min: number, max: number): number {
  const range = max - min;
  if (range <= 0) return 0;
  return clamp(((value - min) / range) * 100, 0, 100);
}

/** The rail look with two thumbs (Figma "Range Slider"): two native range inputs over a 6px rail. */
export const SliderRailRange = forwardRef<HTMLDivElement, SliderRailRangeProps>(
  (
    {
      value,
      defaultValue,
      min = 0,
      max = 100,
      step = 1,
      minDistance,
      label,
      optional = false,
      showValue = true,
      formatValue,
      formatThumbValue,
      tooltip = false,
      'aria-label': ariaLabel,
      lowerAriaLabel,
      upperAriaLabel,
      disabled = false,
      readOnly = false,
      editable = false,
      onValueChange,
      onValueCommit,
      name,
      id,
      className,
      style,
      // Track-look and single-thumb options that the rail range ignores.
      look: _look,
      largeStep: _largeStep,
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
      extraKey: _extraKey,
      onActiveThumbChange: _onActiveThumbChange,
      onDraggingChange: _onDraggingChange,
      iconProps: _iconProps,
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
    // Read-only: focusable and announced, but the values never change (disabled wins).
    const locked = readOnly && !disabled;
    const lockedRef = useRef(locked);
    lockedRef.current = locked;
    const baseId = id ?? `range-slider-${reactId}`;
    const lowerId = `${baseId}-lower`;
    const upperId = `${baseId}-upper`;

    const trackRef = useRef<HTMLDivElement>(null);
    const lowerRef = useRef<HTMLInputElement>(null);
    const upperRef = useRef<HTMLInputElement>(null);
    /* A thumb drag is in progress. */
    const dragging = useRef(false);
    /* While both thumbs coincide the drag direction picks the thumb: the
       native input that grabbed the press can't pass its neighbour, so its
       moves are routed to the other value (set once the direction is known). */
    const swap = useRef<'lower' | 'upper' | null>(null);

    /* Pointer-only: a press on the bare track moves the nearest thumb and
       focuses its input (handlePointerDown); cancelling that mousedown stops
       the browser from then moving focus to <body>. Keyboard users reach the
       native range inputs directly. */
    useEffect(() => {
      const el = trackRef.current;
      if (!el) return;
      const keepThumbFocus = (event: MouseEvent): void => {
        if (event.target === event.currentTarget) event.preventDefault();
      };
      el.addEventListener('mousedown', keepThumbFocus);
      return () => el.removeEventListener('mousedown', keepThumbFocus);
    }, []);

    useEffect(() => {
      const release = (): void => {
        if (swap.current) (swap.current === 'lower' ? lowerRef : upperRef).current?.focus();
        dragging.current = false;
        swap.current = null;
      };
      window.addEventListener('pointerup', release);
      window.addEventListener('pointercancel', release);
      return () => {
        window.removeEventListener('pointerup', release);
        window.removeEventListener('pointercancel', release);
      };
    }, []);
    const [lowerOnTop, setLowerOnTop] = useState(false);

    const gap = minDistance ?? step;
    const [[lower, upper], store] = useControllableState<SliderRange>({
      value: value as SliderRange | undefined,
      defaultValue: (defaultValue as SliderRange | undefined) ?? [min, min],
      name: 'Slider range value',
    });
    const safeLower = clamp(lower, min, max);
    const safeUpper = clamp(upper, min, max);
    const commit = useCallback(
      (next: SliderRange) => {
        const thumb: SliderThumb = next[0] !== safeLower ? 'lo' : 'hi';
        const moved = thumb === 'lo' ? next[0] - safeLower : next[1] - safeUpper;
        store(next);
        onValueChange?.(next, { thumb, dir: moved >= 0 ? 1 : -1 });
      },
      [store, onValueChange, safeLower, safeUpper],
    );
    const shown = useLatest({ lo: safeLower, hi: safeUpper, gap: minDistance ?? step, min, max });
    const commitRef = useLatest(onValueCommit);
    // The native `change` event fires once a drag or key press has finished:
    // the moved thumb's value, kept off its partner as the input handlers do.
    useEffect(() => {
      const lowerEl = lowerRef.current;
      const upperEl = upperRef.current;
      const done = (e: Event) => {
        const raw = Number((e.target as HTMLInputElement).value);
        const { lo, hi, gap: d, min: a, max: b } = shown.current;
        if (lockedRef.current) return;
        if (swap.current || !commitRef.current) return void commitRef.current?.([lo, hi]);
        commitRef.current(
          e.target === lowerEl
            ? [clamp(Math.min(raw, hi - d), a, b), hi]
            : [lo, clamp(Math.max(raw, lo + d), a, b)],
        );
      };
      lowerEl?.addEventListener('change', done);
      upperEl?.addEventListener('change', done);
      return () => {
        lowerEl?.removeEventListener('change', done);
        upperEl?.removeEventListener('change', done);
      };
    }, [commitRef, shown]);

    const handleLowerChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
        if (locked) return;
        const raw = Number(event.target.value);
        if (dragging.current && (swap.current === 'upper' || (safeLower === safeUpper && raw > safeUpper))) {
          swap.current = 'upper';
          const moved = clamp(Math.max(raw, safeLower + gap), min, max);
          if (moved !== safeUpper) commit([safeLower, moved]);
          return;
        }
        const nextLower = Math.min(raw, safeUpper - gap);
        const clamped = clamp(nextLower, min, max);
        if (clamped === safeLower) return;
        commit([clamped, safeUpper]);
      },
      [commit, locked, safeLower, safeUpper, gap, min, max],
    );

    const handleUpperChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
        if (locked) return;
        const raw = Number(event.target.value);
        if (dragging.current && (swap.current === 'lower' || (safeLower === safeUpper && raw < safeLower))) {
          swap.current = 'lower';
          const moved = clamp(Math.min(raw, safeUpper - gap), min, max);
          if (moved !== safeLower) commit([moved, safeUpper]);
          return;
        }
        const nextUpper = Math.max(raw, safeLower + gap);
        const clamped = clamp(nextUpper, min, max);
        if (clamped === safeUpper) return;
        commit([safeLower, clamped]);
      },
      [commit, locked, safeLower, safeUpper, gap, min, max],
    );

    // Thumbs stacked on one end: the pointer logic can't free them (the
    // upper input always wins), so raise the one that can still move.
    const atMax = safeLower === safeUpper && safeUpper >= max;
    const atMin = safeLower === safeUpper && safeLower <= min;
    const lowerRaised = atMax ? true : atMin ? false : lowerOnTop;

    const lowerPct = toPercent(safeLower, min, max);
    const upperPct = toPercent(safeUpper, min, max);
    // Equal non-zero values are still a range; only [min, min] is empty.
    const hasFill = safeUpper > safeLower || safeLower > min;

    // Both inputs span the whole track, so where the thumbs overlap the
    // later (upper) input would always win. Raise whichever thumb is
    // nearest to the hovering pointer; ties go to the side of the pointer.
    const handlePointerMove = useCallback(
      (event: PointerEvent<HTMLDivElement>) => {
        if (event.buttons || !trackRef.current) return;
        const rect = trackRef.current.getBoundingClientRect();
        const range = max - min;
        const x = (v: number) =>
          rect.left + (range > 0 ? (v - min) / range : 0) * rect.width;
        const dl = Math.abs(event.clientX - x(safeLower));
        const du = Math.abs(event.clientX - x(safeUpper));
        setLowerOnTop(dl < du || (dl === du && event.clientX < x(safeLower)));
      },
      [min, max, safeLower, safeUpper],
    );

    // Press on the bare track (the inputs only take the pointer on their
    // thumbs): the nearest thumb jumps there and takes focus, like the single
    // Slider. A press on a thumb starts a drag instead.
    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || locked) return;
      if (event.target !== event.currentTarget) {
        dragging.current = true;
        swap.current = null;
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      const frac = rect.width > 0 ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0;
      const stepped = Math.round((frac * (max - min)) / step) * step + min;
      const v = clamp(stepped, min, max);
      const toLower =
        Math.abs(v - safeLower) < Math.abs(v - safeUpper) ||
        (Math.abs(v - safeLower) === Math.abs(v - safeUpper) && v < safeLower);
      if (toLower) {
        commit([clamp(Math.min(v, safeUpper - gap), min, max), safeUpper]);
        lowerRef.current?.focus();
      } else {
        commit([safeLower, clamp(Math.max(v, safeLower + gap), min, max)]);
        upperRef.current?.focus();
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (locked && VALUE_KEYS.has(event.key)) event.preventDefault();
    };

    const formatThumb = (v: number) =>
      formatThumbValue ? formatThumbValue(v) : numberFormat.format(v);

    const formattedValue = formatValue
      ? formatValue([safeLower, safeUpper])
      : `${numberFormat.format(safeLower)} – ${numberFormat.format(safeUpper)}`;

    const rootStyle: CSSProperties = {
      ...(style ?? {}),
      ['--rs-lower' as string]: `${lowerPct}%`,
      ['--rs-upper' as string]: `${upperPct}%`,
    };

    const accessibleLabel = typeof label === 'string' ? label : ariaLabel;
    const lowerLabel =
      lowerAriaLabel ??
      (accessibleLabel ? `${accessibleLabel} minimum` : 'Minimum value');
    const upperLabel =
      upperAriaLabel ??
      (accessibleLabel ? `${accessibleLabel} maximum` : 'Maximum value');

    return (
      <div
        ref={ref}
        className={clsx(
          rangeStyles.root,
          disabled && rangeStyles.disabled,
          locked && rangeStyles.readOnly,
          tooltip && rangeStyles.withTooltip,
          className,
        )}
        data-readonly={locked || undefined}
        data-fill={hasFill ? 'positive' : 'zero'}
        // Marks the whole control (label, value readout) as inactive, not just the inputs.
        aria-disabled={disabled || undefined}
        style={rootStyle}
        {...rest}
      >
        {(label != null || showValue) && (
          <div className={rangeStyles.header}>
            {label != null && (
              <label className={rangeStyles.label} htmlFor={lowerId}>
                {label}
                {optional && (
                  <>
                    {/* Real space so the accessible name reads "Label (Optional)". */}
                    <span className={rangeStyles.srOnly}> </span>
                    <span className={rangeStyles.optional}>(Optional)</span>
                  </>
                )}
              </label>
            )}
            {showValue && (
              <span className={rangeStyles.value} aria-hidden="true">
                {formattedValue}
              </span>
            )}
          </div>
        )}
        <div
          ref={trackRef}
          className={rangeStyles.track}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
        >
          <div className={rangeStyles.trackBg} />
          <div className={rangeStyles.trackFill} />
          <input
            ref={lowerRef}
            id={lowerId}
            type="range"
            className={clsx(
              rangeStyles.input,
              rangeStyles.inputLower,
              lowerRaised && rangeStyles.onTop,
            )}
            min={min}
            max={max}
            step={step}
            value={safeLower}
            disabled={disabled}
            name={name}
            aria-readonly={locked || undefined}
            aria-label={lowerLabel}
            aria-valuetext={formatThumbValue?.(safeLower)}
            onChange={handleLowerChange}
            onKeyDown={handleKeyDown}
          />
          <input
            ref={upperRef}
            id={upperId}
            type="range"
            className={clsx(rangeStyles.input, rangeStyles.inputUpper)}
            min={min}
            max={max}
            step={step}
            value={safeUpper}
            disabled={disabled}
            name={name}
            aria-readonly={locked || undefined}
            aria-label={upperLabel}
            aria-valuetext={formatThumbValue?.(safeUpper)}
            onChange={handleUpperChange}
            onKeyDown={handleKeyDown}
          />
          {tooltip && (
            <>
              <div
                className={clsx(rangeStyles.tooltip, rangeStyles.tooltipLower)}
                aria-hidden="true"
              >
                {formatThumb(safeLower)}
              </div>
              <div
                className={clsx(rangeStyles.tooltip, rangeStyles.tooltipUpper)}
                aria-hidden="true"
              >
                {formatThumb(safeUpper)}
              </div>
            </>
          )}
        </div>
        {editable && (
          <SliderFields
            values={[safeLower, safeUpper]}
            labels={[lowerLabel, upperLabel]}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            readOnly={locked}
            onCommit={(i, n) => {
              const next: SliderRange = i === 0 ? [clamp(Math.min(n, safeUpper - gap), min, max), safeUpper] : [safeLower, clamp(Math.max(n, safeLower + gap), min, max)];
              commit(next);
              onValueCommit?.(next);
            }}
          />
        )}
      </div>
    );
  },
);

SliderRailRange.displayName = 'SliderRailRange';
