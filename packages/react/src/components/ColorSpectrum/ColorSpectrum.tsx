import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { clsx } from 'clsx';
import { clamp } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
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
}

/** Figma default thumb position: left `calc(50% + 84px)`, top `calc(50% - 11px)` in a 232px field. */
const DEFAULT_VALUE: ColorSpectrumValue = { x: 200 / 232, y: 105 / 232 };

/** Arrow-key increment (1% of the field per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the field). */
const BIG_STEP = 0.1;

const valueText = ({ x, y }: ColorSpectrumValue): string =>
  `Saturation ${Math.round(x * 100)}%, brightness ${Math.round((1 - y) * 100)}%`;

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
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => {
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
        x: clamp((clientX - rect.left) / rect.width, 0, 1),
        y: clamp((clientY - rect.top) / rect.height, 0, 1),
      });
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
      if (disabled || event.button !== 0) return;
      const el = event.currentTarget;
      el.setPointerCapture(event.pointerId);
      el.focus();
      updateFromPointer(event.clientX, event.clientY, el);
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
    };

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          hue !== undefined && styles.hsv,
          border && styles.bordered,
          disabled && styles.disabled,
          className,
        )}
        role="slider"
        aria-label={ariaLabel ?? 'Color spectrum'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(current.x * 100)}
        aria-valuetext={valueText(current)}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        style={rootStyle}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <div className={styles.overlay} aria-hidden="true" />
        <div className={styles.handle} aria-hidden="true" />
      </div>
    );
  },
);

ColorSpectrum.displayName = 'ColorSpectrum';
