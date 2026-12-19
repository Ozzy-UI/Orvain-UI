import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { clsx } from 'clsx';
import { clamp } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ColorSlider/ColorSlider.module.css';

/** Slider kind: a `hue` (rainbow) or an `opacity` track. */
export type ColorSliderType = 'hue' | 'opacity';

/** Position along the track, 0 (left) → 1 (right), or `min`..`max` in real units. */
export type ColorSliderValue = number;

export interface ColorSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'onChange' | 'defaultValue'> {
  /** `hue` (rainbow) or `opacity` (transparent to `color`). @default 'hue' */
  type?: ColorSliderType;
  /** Controlled position. */
  value?: ColorSliderValue;
  /** Uncontrolled initial position (hue 0.8, opacity 1). */
  defaultValue?: ColorSliderValue;
  /** Track end colour for `opacity` (default Blue/700). Ignored for `hue`. */
  color?: string;
  /** Disable interaction. */
  disabled?: boolean;
  /** Fires with the next position on pointer drag or arrow-key move. */
  onValueChange?: (value: ColorSliderValue) => void;
  /** Real units. When `max` is set, `value` and `onValueChange` run from `min`
   *  to `max` (hue 0 to 360, opacity 0 to 100) instead of 0 to 1, the keys move
   *  by `step` (Shift and the Page keys by `bigStep`) and the handle announces
   *  the real number. */
  max?: number;
  /** Real units: the low end. @default 0 */
  min?: number;
  /** Real units: one arrow-key press, and the grid a drag snaps to. @default 1 */
  step?: number;
  /** Real units: Shift + arrow and the Page keys. @default 10 */
  bigStep?: number;
  /** Fires when a pointer drag ends (released or cancelled). */
  onDragEnd?: () => void;
}

/** Default positions: hue thumb ≈ 80%, opacity thumb at the right end. */
const DEFAULTS: Record<ColorSliderType, ColorSliderValue> = {
  hue: 0.8,
  opacity: 1,
};

/** Arrow-key increment (1% of the track per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the track). */
const BIG_STEP = 0.1;

/** Default spoken value — hue in degrees, opacity as a percentage. */
const defaultValueText = (type: ColorSliderType, stop: number): string =>
  type === 'hue' ? `${Math.round(stop * 360)}°` : `${Math.round(stop * 100)}%`;

/**
 * ColorSlider — the track of the colour blocks. It fills the width of its
 * container, with a 12px track, a hairline edge and one round handle.
 *
 * `hue` paints the canonical HSL spectrum; `opacity` paints a transparent to
 * colour fill over a checkerboard.
 *
 * Role: the handle is a `role="slider"` (WAI-ARIA slider pattern). Pointer drag
 * moves it; Arrow (1%, Shift = 10%), PageUp/PageDown (10%) and Home/End move
 * it when focused. `aria-valuetext` (default: degrees for hue, percent for
 * opacity) is applied to the handle. Controlled via `value`/`onValueChange`,
 * uncontrolled otherwise.
 */
export const ColorSlider = forwardRef<HTMLDivElement, ColorSliderProps>(
  (
    {
      type = 'hue',
      value,
      defaultValue,
      color,
      disabled = false,
      onValueChange,
      max,
      min = 0,
      step: unitStep = 1,
      bigStep: unitBigStep = 10,
      onDragEnd,
      className,
      style,
      'aria-label': ariaLabel,
      'aria-valuetext': ariaValueText,
      ...rest
    },
    ref,
  ) => {
    const thumbPx = 20; /* colorSliders.geometry.thumbSingle */

    const [current, setCurrent] = useControllableState<ColorSliderValue>({
      value,
      defaultValue: defaultValue ?? DEFAULTS[type],
      onChange: onValueChange,
      name: 'ColorSlider value',
    });
    /* Real units (`max` set): the value runs min..max; the track still works in fractions. */
    const units = max !== undefined;
    const span = units ? (max as number) - min : 1;
    const toFraction = (v: number): number => (units ? clamp(span === 0 ? 0 : (v - min) / span, 0, 1) : v);
    const fromFraction = (f: number): number =>
      units ? clamp(Math.round((min + f * span) / unitStep) * unitStep, min, max as number) : f;
    const stop = toFraction(current);
    const [dragging, setDragging] = useState(false);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const thumbRef = useRef<HTMLDivElement | null>(null);

    /* Pointer-only: a press on the track focuses the thumb
       (onPointerDown); cancelling mousedown stops the browser from then moving
       focus to <body>. Keyboard users reach the thumb (role="slider") directly. */
    useEffect(() => {
      const el = rootRef.current;
      if (!el) return;
      const keepThumbFocus = (event: MouseEvent): void => event.preventDefault();
      el.addEventListener('mousedown', keepThumbFocus);
      return () => el.removeEventListener('mousedown', keepThumbFocus);
    }, []);

    const setRefs = (node: HTMLDivElement | null): void => {
      rootRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    const commit = (fraction: number): void => {
      setCurrent(fromFraction(clamp(fraction, 0, 1)));
    };

    const fractionFromClientX = (clientX: number, el: HTMLElement): number => {
      const rect = el.getBoundingClientRect();
      const usable = rect.width - thumbPx;
      if (usable <= 0) return 0;
      return clamp((clientX - rect.left - thumbPx / 2) / usable, 0, 1);
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || event.button !== 0 || !rootRef.current) return;
      const fraction = fractionFromClientX(event.clientX, rootRef.current);
      try {
        rootRef.current.setPointerCapture(event.pointerId);
      } catch {
        /* the pointer is already gone */
      }
      setDragging(true);
      thumbRef.current?.focus({ preventScroll: true });
      commit(fraction);
    };

    const onPointerEnd = (): void => {
      if (!dragging) return;
      setDragging(false);
      onDragEnd?.();
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || !rootRef.current?.hasPointerCapture(event.pointerId)) return;
      commit(fractionFromClientX(event.clientX, rootRef.current));
    };

    const onThumbKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
      if (disabled) return;
      let next = stop;
      const big = units ? unitBigStep / (span || 1) : BIG_STEP;
      const step = event.shiftKey ? big : units ? unitStep / (span || 1) : STEP;
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowDown':
          next -= step;
          break;
        case 'ArrowRight':
        case 'ArrowUp':
          next += step;
          break;
        case 'PageDown':
          next -= big;
          break;
        case 'PageUp':
          next += big;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      commit(next);
    };

    const rootStyle: CSSProperties = {
      ...style,
      ...(color ? { ['--cmp-color' as string]: color } : null),
    };

    const baseLabel = ariaLabel ?? `${type} slider`;

    return (
      <div
        ref={setRefs}
        className={clsx(styles.root, type === 'opacity' && styles.typeOpacity, disabled && styles.disabled, className)}
        style={rootStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        {...rest}
      >
        <div className={styles.track} aria-hidden="true" />
        <div
          ref={thumbRef}
          className={styles.thumb}
          style={{ ['--cmp-pos' as string]: String(stop) }}
          role="slider"
          aria-label={baseLabel}
          aria-valuemin={units ? min : 0}
          aria-valuemax={units ? max : 100}
          aria-valuenow={units ? Math.round(fromFraction(stop)) : Math.round(stop * 100)}
          aria-valuetext={ariaValueText ?? defaultValueText(type, stop)}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : 0}
          onKeyDown={onThumbKeyDown}
        />
      </div>
    );
  },
);

ColorSlider.displayName = 'ColorSlider';
