import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/RangeSlider/RangeSlider.module.css';

/** Default value format: thousands separators ("1,000"), no rounding. */
const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });

export type RangeSliderValue = [lower: number, upper: number];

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

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

function toPercent(value: number, min: number, max: number): number {
  const range = max - min;
  if (range <= 0) return 0;
  return clamp(((value - min) / range) * 100, 0, 100);
}

export const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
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
      onValueChange,
      name,
      id,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const reactId = useId();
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
    const [[lower, upper], commit] = useControllableState<RangeSliderValue>({
      value,
      defaultValue: defaultValue ?? [min, min],
      onChange: onValueChange,
      name: 'RangeSlider value',
    });
    const safeLower = clamp(lower, min, max);
    const safeUpper = clamp(upper, min, max);

    const handleLowerChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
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
      [commit, safeLower, safeUpper, gap, min, max],
    );

    const handleUpperChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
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
      [commit, safeLower, safeUpper, gap, min, max],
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
      if (disabled) return;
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
          styles.root,
          disabled && styles.disabled,
          tooltip && styles.withTooltip,
          className,
        )}
        data-fill={hasFill ? 'positive' : 'zero'}
        // Marks the whole control (label, value readout) as inactive, not just the inputs.
        aria-disabled={disabled || undefined}
        style={rootStyle}
        {...rest}
      >
        {(label != null || showValue) && (
          <div className={styles.header}>
            {label != null && (
              <label className={styles.label} htmlFor={lowerId}>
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
            {showValue && (
              <span className={styles.value} aria-hidden="true">
                {formattedValue}
              </span>
            )}
          </div>
        )}
        <div
          ref={trackRef}
          className={styles.track}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
        >
          <div className={styles.trackBg} />
          <div className={styles.trackFill} />
          <input
            ref={lowerRef}
            id={lowerId}
            type="range"
            className={clsx(
              styles.input,
              styles.inputLower,
              lowerRaised && styles.onTop,
            )}
            min={min}
            max={max}
            step={step}
            value={safeLower}
            disabled={disabled}
            name={name}
            aria-label={lowerLabel}
            aria-valuetext={formatThumbValue?.(safeLower)}
            onChange={handleLowerChange}
          />
          <input
            ref={upperRef}
            id={upperId}
            type="range"
            className={clsx(styles.input, styles.inputUpper)}
            min={min}
            max={max}
            step={step}
            value={safeUpper}
            disabled={disabled}
            name={name}
            aria-label={upperLabel}
            aria-valuetext={formatThumbValue?.(safeUpper)}
            onChange={handleUpperChange}
          />
          {tooltip && (
            <>
              <div
                className={clsx(styles.tooltip, styles.tooltipLower)}
                aria-hidden="true"
              >
                {formatThumb(safeLower)}
              </div>
              <div
                className={clsx(styles.tooltip, styles.tooltipUpper)}
                aria-hidden="true"
              >
                {formatThumb(safeUpper)}
              </div>
            </>
          )}
        </div>
      </div>
    );
  },
);

RangeSlider.displayName = 'RangeSlider';
