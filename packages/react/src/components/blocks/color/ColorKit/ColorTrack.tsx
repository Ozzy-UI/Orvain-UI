import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { ColorSlider } from '../../../ColorSlider';

export interface ColorTrackProps {
  label: string;
  /** `hue` draws the rainbow, `opacity` fades `color` in over a checkerboard. */
  type?: 'hue' | 'opacity' | undefined;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  big?: number | undefined;
  value: number;
  onChange: (v: number) => void;
  /** Pointer released, or 700 ms after the last key. */
  onEnd?: (() => void) | undefined;
  onEnter?: (() => void) | undefined;
  valueText?: ((v: number) => string) | undefined;
  /** Opacity only: the solid colour at the full end (data). */
  color?: string | undefined;
  className?: string | undefined;
}

/** One track of the colour blocks: Color Slider in its panel look, in real units, with the "change is done" call. */
export const ColorTrack = forwardRef<HTMLElement, ColorTrackProps>(function ColorTrack(
  { label, type = 'hue', min = 0, max = 100, step = 1, big = 10, value, onChange, onEnd, onEnter, valueText, color, className },
  ref,
) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current?.querySelector<HTMLElement>('[role="slider"]') as HTMLElement, []);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <ColorSlider
      ref={root}
      look="panel"
      type={type}
      min={min}
      max={max}
      step={step}
      bigStep={big}
      {...(color !== undefined ? { color } : null)}
      {...(className !== undefined ? { className } : null)}
      aria-label={label}
      aria-valuetext={valueText ? valueText(value) : String(Math.round(value))}
      value={value}
      onValueChange={(v) => onChange(v as number)}
      {...(onEnd ? { onDragEnd: onEnd } : null)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && onEnter) {
          onEnter();
          return;
        }
        // A key the track took (it stops the default) is a change: report the end after a pause.
        if (!e.defaultPrevented) return;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => onEnd?.(), 700);
      }}
    />
  );
});
