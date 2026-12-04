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

/** Slider kind. Mirrors the Figma "Type" axis (the two Gradient variants fold
 *  into `gradient` + `activeStop`). */
export type ColorSliderType = 'hue' | 'opacity' | 'gradient';

/** Position(s) along the track, each 0 (left) → 1 (right). `hue`/`opacity` use
 *  a single number; `gradient` uses one position per stop (default `[left, right]`). */
export type ColorSliderValue = number | number[];

export interface ColorSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'onChange' | 'defaultValue'> {
  /** Figma "Type" — `hue` (rainbow) · `opacity` · `gradient` (two stops). Default `hue`. */
  type?: ColorSliderType;
  /** Controlled position(s). `number` for hue/opacity, `[left, right]` for gradient. */
  value?: ColorSliderValue;
  /** Uncontrolled initial position(s) (defaults to the Figma position per type). */
  defaultValue?: ColorSliderValue;
  /** Track end colour for `opacity`/`gradient` (default Blue/700). Ignored for `hue`. */
  color?: string;
  /** Gradient only — CSS colour of each stop (parallel to `value`). Paints the
   *  track and each stop's handle. Omit for the default transparent → `color` look. */
  colors?: string[];
  /** Gradient only — index of the stop that wears the active ring. Default `0`. */
  activeStop?: number;
  /** Gradient only — fires when a stop becomes the active one (press or focus). */
  onActiveStopChange?: (index: number) => void;
  /** Gradient only — fires when Delete / Backspace is pressed on a stop. */
  onRemoveStop?: (index: number) => void;
  /** Disable interaction (role-implied — no Figma variant). */
  disabled?: boolean;
  /** Fires with the next position(s) on pointer drag or arrow-key move. */
  onValueChange?: (value: ColorSliderValue) => void;
  /** `panel`: the track of the colour blocks. It fills the width of its
   *  container, with a 12px track, a hairline edge and a handle that grows
   *  while it is dragged. @default 'default' */
  look?: ColorSliderLook;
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

/** Look of the track. */
export type ColorSliderLook = 'default' | 'panel';

/** Figma default positions: hue thumb ≈ 77.2%, opacity thumb at the right end,
 *  gradient stops flush left+right. */
const DEFAULTS: Record<ColorSliderType, ColorSliderValue> = {
  hue: 0.8,
  opacity: 1,
  gradient: [0, 1],
};

/** Arrow-key increment (1% of the track per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the track). */
const BIG_STEP = 0.1;

/** Default spoken value — hue in degrees, opacity/gradient as a percentage. */
const defaultValueText = (type: ColorSliderType, stop: number): string =>
  type === 'hue' ? `${Math.round(stop * 360)}°` : `${Math.round(stop * 100)}%`;

const toStops = (value: ColorSliderValue): number[] =>
  Array.isArray(value) ? value : [value];

/** Drops the alpha channel of an `rgba(...)` colour (stop handles are opaque). */
const opaque = (css: string): string =>
  css.replace(/^rgba(([^,]+),([^,]+),([^,]+),[^)]+)$/i, 'rgb($1,$2,$3)');

/** Accessible name of a gradient stop: first = start, last = end. */
const stopName = (index: number, count: number): string =>
  index === 0 ? 'start' : index === count - 1 ? 'end' : `stop ${index + 1}`;

/**
 * ColorSlider — a 232px-wide colour-picker track with draggable circular
 * handle(s).
 *
 * `hue` paints the canonical HSL spectrum with one handle; `opacity` paints a
 * transparent→colour fill over white with one handle; `gradient` is a 40px-tall
 * two-stop editor whose `activeStop` handle wears a blue/white/blue ring.
 *
 * Role: each handle is a `role="slider"` (WAI-ARIA slider pattern). Pointer drag
 * moves the nearest handle; Arrow (1%, Shift = 10%), PageUp/PageDown (10%) and
 * Home/End move the focused handle. `aria-valuetext` (default: degrees for hue,
 * percent otherwise) is applied to every handle. Controlled via
 * `value`/`onValueChange`, uncontrolled otherwise.
 */
export const ColorSlider = forwardRef<HTMLDivElement, ColorSliderProps>(
  (
    {
      type = 'hue',
      value,
      defaultValue,
      color,
      colors,
      activeStop = 0,
      onActiveStopChange,
      onRemoveStop,
      disabled = false,
      onValueChange,
      look = 'default',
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
    const isGradient = type === 'gradient';
    const thumbPx = isGradient ? 32 : 20; /* colorSliders.geometry.thumb* */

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
    const stops = toStops(current).map(toFraction);
    const [dragging, setDragging] = useState(false);

    const [active, setActive] = useState<number>(activeStop);
    useEffect(() => setActive(activeStop), [activeStop]);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const thumbRefs = useRef<(HTMLDivElement | null)[]>([]);
    const dragIndex = useRef<number>(0);

    /* Pointer-only: a press on the track focuses the nearest thumb
       (onPointerDown); cancelling mousedown stops the browser from then moving
       focus to <body>. Keyboard users reach the thumbs (role="slider") directly. */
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

    const commit = (index: number, fraction: number): void => {
      const f = fromFraction(clamp(fraction, 0, 1));
      const next: ColorSliderValue = isGradient
        ? toStops(current).map((p, i) => (i === index ? f : p))
        : f;
      setCurrent(next);
    };

    const fractionFromClientX = (clientX: number, el: HTMLElement): number => {
      const rect = el.getBoundingClientRect();
      const usable = rect.width - thumbPx;
      if (usable <= 0) return 0;
      return clamp((clientX - rect.left - thumbPx / 2) / usable, 0, 1);
    };

    const nearestIndex = (fraction: number): number => {
      if (!isGradient) return 0;
      let best = 0;
      stops.forEach((p, i) => {
        if (Math.abs(p - fraction) < Math.abs((stops[best] ?? 0) - fraction)) best = i;
      });
      return best;
    };

    const activate = (index: number): void => {
      setActive(index);
      if (isGradient && index !== active) onActiveStopChange?.(index);
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || event.button !== 0 || !rootRef.current) return;
      const fraction = fractionFromClientX(event.clientX, rootRef.current);
      const index = nearestIndex(fraction);
      dragIndex.current = index;
      activate(index);
      try {
        rootRef.current.setPointerCapture(event.pointerId);
      } catch {
        /* the pointer is already gone */
      }
      setDragging(true);
      thumbRefs.current[index]?.focus({ preventScroll: true });
      commit(index, fraction);
    };

    const onPointerEnd = (): void => {
      if (!dragging) return;
      setDragging(false);
      onDragEnd?.();
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || !rootRef.current?.hasPointerCapture(event.pointerId)) return;
      commit(dragIndex.current, fractionFromClientX(event.clientX, rootRef.current));
    };

    const onThumbKeyDown = (index: number) => (
      event: KeyboardEvent<HTMLDivElement>,
    ): void => {
      if (disabled) return;
      let next = stops[index] ?? 0;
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
        case 'Delete':
        case 'Backspace':
          if (!isGradient || !onRemoveStop) return;
          event.preventDefault();
          onRemoveStop(index);
          return;
        default:
          return;
      }
      event.preventDefault();
      activate(index);
      commit(index, next);
    };

    /* Gradient with per-stop colours: paint the track in position order (stops
       may cross) from the stops' own colours. */
    const stopColors = isGradient && colors && colors.length === stops.length ? colors : null;
    const trackBg = stopColors
      ? `linear-gradient(to right, ${stops
          .map((p, i) => ({ p, c: stopColors[i] as string }))
          .sort((a, b) => a.p - b.p)
          .map(({ p, c }) => `${c} ${p * 100}%`)
          .join(', ')})`
      : null;

    const rootStyle: CSSProperties = {
      ...style,
      ...(color ? { ['--cmp-color' as string]: color } : null),
      ...(trackBg ? { ['--cmp-track-bg' as string]: trackBg } : null),
    };

    const baseLabel = ariaLabel ?? `${type} slider`;

    return (
      <div
        ref={setRefs}
        className={clsx(
          styles.root,
          type === 'opacity' && styles.typeOpacity,
          isGradient && styles.typeGradient,
          look === 'panel' && styles.panel,
          dragging && styles.dragging,
          disabled && styles.disabled,
          className,
        )}
        style={rootStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        {...rest}
      >
        <div className={styles.track} aria-hidden="true" />
        {stops.map((stop, index) => (
          <div
            key={index}
            ref={(node) => {
              thumbRefs.current[index] = node;
            }}
            className={clsx(
              styles.thumb,
              isGradient && index === active && styles.thumbActive,
            )}
            style={{
              ['--cmp-pos' as string]: String(stop),
              ...(stopColors
                ? { ['--cmp-thumb-fill' as string]: opaque(stopColors[index] as string) }
                : null),
            }}
            role="slider"
            aria-label={isGradient ? `${baseLabel} ${stopName(index, stops.length)}` : baseLabel}
            aria-valuemin={units ? min : 0}
            aria-valuemax={units ? max : 100}
            aria-valuenow={units ? Math.round(fromFraction(stop)) : Math.round(stop * 100)}
            aria-valuetext={ariaValueText ?? defaultValueText(type, stop)}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            onKeyDown={onThumbKeyDown(index)}
            onFocus={() => {
              if (isGradient && index !== active) activate(index);
            }}
          />
        ))}
      </div>
    );
  },
);

ColorSlider.displayName = 'ColorSlider';
