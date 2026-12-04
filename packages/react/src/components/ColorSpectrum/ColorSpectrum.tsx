import {
  forwardRef,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { areaKeyStep, clamp, type OrvainTranslate, enFormsColorSpectrum } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/ColorSpectrum/ColorSpectrum.module.css';

/** Thumb position as fractions of the field (0 = left/top, 1 = right/bottom). */
export interface ColorSpectrumValue {
  /** Horizontal position — maps to saturation (0 left → 1 right). */
  x: number;
  /** Vertical position — maps to inverse brightness (0 top → 1 bottom). */
  y: number;
}

export interface ColorSpectrumProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'color' | 'onChange' | 'defaultValue'> {
  /** Figma "Border" — draw the 1.2px subtle outer border (default `false`). */
  border?: boolean;
  /** Spectrum hue — the saturated corner of the field (default Brand/Surface/Base). */
  color?: string;
  /** Thumb inner fill — the selected colour (default Brand/Surface/Strong). */
  handleColor?: string;
  /** Hue in degrees (0–360). When set, the field is drawn as a true HSV
   *  saturation × brightness plane for that hue, so the pixel under the handle
   *  equals the selected colour. Unset keeps the static Figma drawing. */
  hue?: number;
  /** Controlled thumb position. Pair with `onValueChange`. */
  value?: ColorSpectrumValue;
  /** Uncontrolled initial thumb position (defaults to the Figma position). */
  defaultValue?: ColorSpectrumValue;
  /** Disable interaction (role-implied — no Figma variant). */
  disabled?: boolean;
  /** Fires with the next `{ x, y }` on pointer drag or arrow-key move. */
  onValueChange?: (value: ColorSpectrumValue) => void;
  /** `panel`: the field of the colour blocks. It fills the width of its
   *  container at `height`, has the 12px corner and a hairline edge, and a 20px
   *  handle that stays whole inside the field and grows while it is dragged.
   *  @default 'default' */
  look?: ColorSpectrumLook;
  /** Panel look only: the field height in px. @default 176 */
  height?: number;
  /** `pair`: the handle carries two sliders, saturation and brightness, each
   *  with its own name. The axis moved last holds the tab stop.
   *  @default 'single' */
  sliders?: ColorSpectrumSliders;
  /** Pair only: name of the saturation slider. Default: the field's label. */
  saturationLabel?: string;
  /** Pair only: name of the brightness slider. Default: the field's label. */
  brightnessLabel?: string;
  /** Pair only: spoken value of the saturation slider. */
  saturationValueText?: string;
  /** Pair only: spoken value of the brightness slider. */
  brightnessValueText?: string;
  /** The handle slides to its new place (set it while the colour is changed
   *  from outside, by a swatch for example). @default false */
  glide?: boolean;
  /** Drawn over the field and under the handle (a contrast map). */
  overlay?: ReactNode;
  /** Drawn over the field and the handle (labels). */
  children?: ReactNode;
  /** Fires when a pointer drag ends (released or cancelled). */
  onDragEnd?: () => void;
}

/** Look of the field. */
export type ColorSpectrumLook = 'default' | 'panel';

/** One slider on the field, or a pair on the handle. */
export type ColorSpectrumSliders = 'single' | 'pair';

/** Panel look: the handle centre stays this far (half a handle) inside the field. */
const PANEL_INSET = 10;

/** Figma default thumb position: left `calc(50% + 84px)`, top `calc(50% - 11px)` in a 232px field. */
const DEFAULT_VALUE: ColorSpectrumValue = { x: 200 / 232, y: 105 / 232 };

/** Arrow-key increment (1% of the field per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the field). */
const BIG_STEP = 0.1;

const valueText = (t: OrvainTranslate, { x, y }: ColorSpectrumValue): string =>
  t('forms.colorSpectrum.value', { saturation: Math.round(x * 100), brightness: Math.round((1 - y) * 100) });

/**
 * ColorSpectrum — a 232×232 saturation/brightness picker field with a draggable
 * selection thumb.
 *
 * The field is a 135° white→hue gradient over a flat hue fill (saturation),
 * darkened by a bottom black overlay (brightness). The thumb is a white-ringed
 * disc whose inner fill is the selected colour.
 *
 * Role: 2D slider (`role="slider"`). Following the established colour-area
 * pattern, a single focusable element exposes `aria-valuetext` for the 2D
 * position (`aria-valuenow` = saturation); pointer drag and the arrow keys
 * (both axes, 1% — Shift 10%) move the thumb, Home/End jump saturation to
 * 0/100% and PageUp/PageDown step brightness by 10%.
 * Controlled via `value`/`onValueChange`, uncontrolled otherwise.
 */
export const ColorSpectrum = forwardRef<HTMLDivElement, ColorSpectrumProps>(
  (
    {
      border = false,
      color,
      handleColor,
      hue,
      value,
      defaultValue,
      disabled = false,
      onValueChange,
      look = 'default',
      height,
      sliders = 'single',
      saturationLabel,
      brightnessLabel,
      saturationValueText,
      brightnessValueText,
      glide = false,
      overlay,
      children,
      onDragEnd,
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enFormsColorSpectrum);
    const pair = sliders === 'pair';
    const inset = look === 'panel' ? PANEL_INSET : 0;
    const [axis, setAxis] = useState<'x' | 'y'>('x');
    const [dragging, setDragging] = useState(false);
    const xRef = useRef<HTMLSpanElement>(null);
    const yRef = useRef<HTMLSpanElement>(null);
    const [current, commit] = useControllableState<ColorSpectrumValue>({
      value,
      defaultValue: defaultValue ?? DEFAULT_VALUE,
      onChange: onValueChange,
      name: 'ColorSpectrum value',
    });

    const updateFromPointer = (
      clientX: number,
      clientY: number,
      el: HTMLDivElement,
    ): void => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      commit({
        x: clamp((clientX - rect.left - inset) / (rect.width - 2 * inset), 0, 1),
        y: clamp((clientY - rect.top - inset) / (rect.height - 2 * inset), 0, 1),
      });
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || event.button !== 0) return;
      const el = event.currentTarget;
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        /* the pointer is already gone */
      }
      setDragging(true);
      if (pair) {
        // The root is not focusable here: keep the press from moving focus to the page.
        event.preventDefault();
        setAxis('x');
        xRef.current?.focus({ preventScroll: true });
      } else {
        el.focus();
      }
      updateFromPointer(event.clientX, event.clientY, el);
    };

    const onPointerEnd = (): void => {
      if (!dragging) return;
      setDragging(false);
      onDragEnd?.();
    };

    /* Pair: each axis is its own slider on the handle; the one moved last takes focus. */
    const onPairKeyDown = (event: KeyboardEvent<HTMLSpanElement>): void => {
      if (disabled) return;
      const next = areaKeyStep(event.key, event.shiftKey, { s: current.x, v: 1 - current.y });
      if (!next) return;
      event.preventDefault();
      commit({ x: next.s, y: 1 - next.v });
      if (next.axis !== axis) {
        setAxis(next.axis);
        requestAnimationFrame(() => (next.axis === 'x' ? xRef : yRef).current?.focus({ preventScroll: true }));
      }
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
      updateFromPointer(event.clientX, event.clientY, event.currentTarget);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
      if (disabled) return;
      let { x, y } = current;
      const step = event.shiftKey ? BIG_STEP : STEP;
      switch (event.key) {
        case 'ArrowLeft':
          x -= step;
          break;
        case 'ArrowRight':
          x += step;
          break;
        case 'ArrowUp':
          y -= step;
          break;
        case 'ArrowDown':
          y += step;
          break;
        case 'PageUp':
          y -= BIG_STEP;
          break;
        case 'PageDown':
          y += BIG_STEP;
          break;
        case 'Home':
          x = 0;
          break;
        case 'End':
          x = 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      commit({ x: clamp(x, 0, 1), y: clamp(y, 0, 1) });
    };

    const rootStyle: CSSProperties = {
      ...style,
      ['--cmp-x' as string]: String(current.x),
      ['--cmp-y' as string]: String(current.y),
      ...(color ? { ['--cmp-spectrum' as string]: color } : null),
      ...(handleColor ? { ['--cmp-handle-fill' as string]: handleColor } : null),
      ...(hue !== undefined ? { ['--cmp-hue' as string]: String(hue) } : null),
      ...(height !== undefined ? { ['--cmp-height' as string]: `${height}px` } : null),
    };

    const label = ariaLabel ?? t('forms.colorSpectrum.label');
    const spoken = valueText(t, current);

    if (pair) {
      const saturation = Math.round(current.x * 100);
      const brightness = Math.round((1 - current.y) * 100);
      return (
        <div
          ref={ref}
          className={clsx(
            styles.root,
            hue !== undefined && styles.hsv,
            border && styles.bordered,
            look === 'panel' && styles.panel,
            dragging && styles.dragging,
            glide && styles.glide,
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
          <div className={styles.overlay} aria-hidden="true" />
          {overlay}
          <div className={styles.handle}>
            <span
              ref={xRef}
              className={styles.axis}
              role="slider"
              tabIndex={disabled ? -1 : axis === 'x' ? 0 : -1}
              aria-label={saturationLabel ?? label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={saturation}
              aria-valuetext={saturationValueText ?? spoken}
              aria-disabled={disabled || undefined}
              onKeyDown={onPairKeyDown}
              onFocus={() => setAxis('x')}
            />
            <span
              ref={yRef}
              className={styles.axis}
              role="slider"
              tabIndex={disabled ? -1 : axis === 'y' ? 0 : -1}
              aria-label={brightnessLabel ?? label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={brightness}
              aria-valuetext={brightnessValueText ?? spoken}
              aria-disabled={disabled || undefined}
              onKeyDown={onPairKeyDown}
              onFocus={() => setAxis('y')}
            />
          </div>
          {children}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          hue !== undefined && styles.hsv,
          border && styles.bordered,
          look === 'panel' && styles.panel,
          dragging && styles.dragging,
          glide && styles.glide,
          disabled && styles.disabled,
          className,
        )}
        role="slider"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(current.x * 100)}
        aria-valuetext={spoken}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        style={rootStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <div className={styles.overlay} aria-hidden="true" />
        {overlay}
        <div className={styles.handle} aria-hidden="true" />
        {children}
      </div>
    );
  },
);

ColorSpectrum.displayName = 'ColorSpectrum';
