import { clamp, sliderKeyValue } from '@orvain/utils';
import { useProgressDrag } from './useDrag';
import { useProgressHold } from './useHold';

export interface GaugeControlOptions {
  /** The end of the scale either side of zero. */
  max: () => number;
  /** The reading now. */
  value: () => number;
  /** The reading was set by the user (drag, keys or the buttons); already kept between `-max` and `max`. */
  onChange: (value: number) => void;
  /** The reading for the pointer on the dial, arc or bar (null: none here). */
  onPos: (e: PointerEvent) => number | null;
  /** The steppers are off (a run is in progress). */
  busy?: () => boolean;
}

/**
 * The control of a gauge: drag (pointer capture and focus), arrow keys, Page keys, Home and End,
 * and the hold-to-repeat minus and plus steppers. Bind `slider` on the `role="slider"` element
 * and `less` / `more` on the two IconButtons with `v-on`. Shared by the three gauges.
 */
export function useGaugeControl({ max, value, onChange, onPos, busy = () => false }: GaugeControlOptions) {
  const set = (v: number) => onChange(clamp(v, -max(), max()));
  const drag = useProgressDrag((e) => {
    const v = onPos(e);
    if (v !== null) set(v);
  });
  const less = useProgressHold(() => set(value() - 1), () => busy() || value() <= -max());
  const more = useProgressHold(() => set(value() + 1), () => busy() || value() >= max());
  const keydown = (e: KeyboardEvent) => {
    const next = sliderKeyValue(e.key, false, value(), { min: -max(), max: max(), step: 1, page: 5 });
    if (next === null) return;
    e.preventDefault();
    set(next);
  };
  return { slider: { keydown, ...drag }, set, less, more };
}
