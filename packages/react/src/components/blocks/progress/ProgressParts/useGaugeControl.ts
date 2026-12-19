import { type KeyboardEvent, type PointerEvent } from 'react';
import { clamp, sliderKeyValue } from '@orvain/utils';
import { useProgressDrag } from './useDrag';
import { useProgressHold } from './useHold';

export interface GaugeControlOptions {
  /** The end of the scale either side of zero. */
  max: number;
  /** The reading now. */
  value: number;
  /** The reading right now, read when a held button repeats. */
  read: () => number;
  /** The reading was set by the user (drag, keys or the buttons); already kept between `-max` and `max`. */
  onChange: (value: number) => void;
  /** The reading for the pointer on the dial, arc or bar (null: none here). */
  onPos: (e: PointerEvent<HTMLElement>) => number | null;
  /** The steppers are off (a run is in progress). */
  busy?: boolean;
}

/**
 * The control of a gauge: drag (pointer capture and focus), arrow keys, Page keys, Home and End,
 * and the hold-to-repeat minus and plus steppers. Spread `slider` on the `role="slider"` element
 * and `less` / `more` on the two IconButtons. Shared by the three gauges.
 */
export function useGaugeControl({ max, value, read, onChange, onPos, busy = false }: GaugeControlOptions) {
  const set = (v: number) => onChange(clamp(v, -max, max));
  const drag = useProgressDrag((e) => {
    const v = onPos(e);
    if (v !== null) set(v);
  });
  const less = useProgressHold(() => set(read() - 1), busy || value <= -max);
  const more = useProgressHold(() => set(read() + 1), busy || value >= max);
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const next = sliderKeyValue(e.key, false, value, { min: -max, max, step: 1, page: 5 });
    if (next === null) return;
    e.preventDefault();
    set(next);
  };
  return { slider: { onKeyDown, ...drag }, set, less, more };
}
