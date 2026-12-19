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
  /** Spectrum hue — the saturated corner of the field (default Brand/Surface/Base). */
  color?: string;
  /** Thumb inner fill — the selected colour (default Brand/Surface/Strong). */
  handleColor?: string;
  /** Hue in degrees (0–360). When set, the field is drawn as a true HSV
   *  saturation × brightness plane for that hue, so the pixel under the handle
   *  equals the selected colour. Unset draws a static sample in `color`. */
  hue?: number;
  /** Controlled thumb position. Pair with `onValueChange`. */
  value?: ColorSpectrumValue;
  /** Uncontrolled initial thumb position. */
  defaultValue?: ColorSpectrumValue;
  /** Disable interaction. */
  disabled?: boolean;
  /** Fires with the next `{ x, y }` on pointer drag or arrow-key move. */
  onValueChange?: (value: ColorSpectrumValue) => void;
  /** The field height in px. The field fills the width of its container.
   *  @default 176 */
  height?: number;
  /** Name of the saturation slider. Default: the field's label. */
  saturationLabel?: string;
  /** Name of the brightness slider. Default: the field's label. */
  brightnessLabel?: string;
  /** Spoken value of the saturation slider. */
  saturationValueText?: string;
  /** Spoken value of the brightness slider. */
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

/** The handle centre stays this far (half a handle) inside the field. */
const PANEL_INSET = 10;

/** Default thumb position: toward the saturated, bright corner. */
const DEFAULT_VALUE: ColorSpectrumValue = { x: 200 / 232, y: 105 / 232 };

const valueText = (t: OrvainTranslate, { x, y }: ColorSpectrumValue): string =>
  t('forms.colorSpectrum.value', { saturation: Math.round(x * 100), brightness: Math.round((1 - y) * 100) });

/**
 * ColorSpectrum — the saturation / brightness field of the colour blocks, with a
 * draggable handle.
 *
 * The field fills its container at `height`, with a 12px corner and a hairline
 * edge. The handle (20px, white-ringed, filled with the selected colour) stays
 * whole inside the field and grows while it is dragged. With `hue` the field is
 * a true HSV plane, so the pixel under the handle is the selected colour.
 *
 * Role: the handle carries two sliders, saturation and brightness, each with
 * its own name; the axis moved last holds the tab stop. Pointer drag and the
 * arrow keys (1%, Shift 10%) move the handle, Home/End jump saturation to
 * 0/100% and PageUp/PageDown step brightness by 10%.
 * Controlled via `value`/`onValueChange`, uncontrolled otherwise.
 */
export const ColorSpectrum = forwardRef<HTMLDivElement, ColorSpectrumProps>(
  (
    {
      color,
      handleColor,
      hue,
      value,
      defaultValue,
      disabled = false,
      onValueChange,
      height,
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
        x: clamp((clientX - rect.left - PANEL_INSET) / (rect.width - 2 * PANEL_INSET), 0, 1),
        y: clamp((clientY - rect.top - PANEL_INSET) / (rect.height - 2 * PANEL_INSET), 0, 1),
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
      // The root is not focusable: keep the press from moving focus to the page.
      event.preventDefault();
      setAxis('x');
      xRef.current?.focus({ preventScroll: true });
      updateFromPointer(event.clientX, event.clientY, el);
    };

    const onPointerEnd = (): void => {
      if (!dragging) return;
      setDragging(false);
      onDragEnd?.();
    };

    /* Each axis is its own slider on the handle; the one moved last takes focus. */
    const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>): void => {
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

    const saturation = Math.round(current.x * 100);
    const brightness = Math.round((1 - current.y) * 100);

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          hue !== undefined && styles.hsv,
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
            onKeyDown={onKeyDown}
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
            onKeyDown={onKeyDown}
            onFocus={() => setAxis('y')}
          />
        </div>
        {children}
      </div>
    );
  },
);

ColorSpectrum.displayName = 'ColorSpectrum';
