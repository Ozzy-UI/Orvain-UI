/**
 * Framework-neutral helpers for "draggable progress bars" (website
 * match): Compression / Spending / Intensity progress bars become WAI-ARIA
 * APG sliders when the consumer opts in (React `onValueChange`, Vue
 * `interactive`). Pointer position → value, and the APG keyboard model.
 */

/** Rounds `value` to the nearest `step` above `min` and clamps it to [min, max]. */
export function snapSliderValue(value: number, min: number, max: number, step: number): number {
  const s = step > 0 ? step : 1;
  const snapped = Math.round((value - min) / s) * s + min;
  const precision = (String(s).split('.')[1] ?? '').length;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(precision))));
}

/** Value under a horizontal pointer position inside `rect` (left = min). */
export function sliderValueFromPointer(
  clientX: number,
  rect: { left: number; width: number },
  min: number,
  max: number,
  step: number,
): number {
  const ratio = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
  return snapSliderValue(min + Math.min(1, Math.max(0, ratio)) * (max - min), min, max, step);
}

/**
 * APG slider keys: ←/↓ −step, →/↑ +step, PageDown / PageUp ∓10 steps,
 * Home → min, End → max. Returns `null` for any other key.
 */
export function sliderValueFromKey(
  key: string,
  value: number,
  min: number,
  max: number,
  step: number,
): number | null {
  const s = step > 0 ? step : 1;
  const big = Math.max(s, (max - min) / 10);
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowDown':
      return snapSliderValue(value - s, min, max, s);
    case 'ArrowRight':
    case 'ArrowUp':
      return snapSliderValue(value + s, min, max, s);
    case 'PageDown':
      return snapSliderValue(value - big, min, max, s);
    case 'PageUp':
      return snapSliderValue(value + big, min, max, s);
    case 'Home':
      return min;
    case 'End':
      return max;
    default:
      return null;
  }
}
