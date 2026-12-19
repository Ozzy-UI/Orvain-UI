import { useCallback, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

export interface UseSeekableOptions {
  /** Where it is now, from `min` to `max`. */
  value: number;
  /** Default 0. */
  min?: number | undefined;
  /** The end of the range (a duration, 1 for a volume). */
  max: number;
  /** Arrow keys move this much. Default 5. */
  step?: number | undefined;
  /** Page Up / Down move this much. Default `step` times 6. */
  bigStep?: number | undefined;
  /** The viewer asks to move to `value` (a press, a drag or a key). Clamped to the range. */
  onSeek?: ((value: number) => void) | undefined;
  /** The pointer is over the track (`value`) or has left it (`null`): for a preview. */
  onPoint?: ((value: number | null) => void) | undefined;
  /** A drag starts or ends. */
  onDragChange?: ((dragging: boolean) => void) | undefined;
  /** Turns the pressed value into the one asked for (a chapter's start). Default: as is. */
  snap?: ((value: number) => number) | undefined;
  /** A press only seeks once; moving afterwards does not drag. Default false. */
  pressOnly?: boolean | undefined;
  /** What a screen reader says for the value. Default: the number. */
  valueText?: string | undefined;
  disabled?: boolean | undefined;
}

export interface UseSeekableResult {
  /** Put on the track element the pointer positions are measured against. */
  ref: RefObject<HTMLElement | null>;
  /** Spread on the same element: role, tabindex, ARIA, pointer and key handlers. */
  props: HTMLAttributes<HTMLElement>;
  dragging: boolean;
}

/**
 * useSeekable — everything a media slider needs: a press or drag anywhere on
 * the track seeks (pointer capture, flipped in right-to-left), the arrow keys
 * move by `step` (Left and Right swap in right-to-left), Home / End jump to
 * the ends and Page Up / Down by `bigStep`. Returns the props of a
 * `role="slider"` element; the owner draws the track.
 */
export function useSeekable({ value, min = 0, max, step = 5, bigStep, onSeek, onPoint, onDragChange, snap, pressOnly = false, valueText, disabled = false }: UseSeekableOptions): UseSeekableResult {
  const ref = useRef<HTMLElement | null>(null);
  const drag = useRef(false);
  const [dragging, setDragging] = useState(false);
  const big = bigStep ?? step * 6;
  const clamp = useCallback((v: number) => Math.min(max, Math.max(min, v)), [min, max]);

  const at = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current;
    const r = el?.getBoundingClientRect();
    if (!el || !r || !r.width) return min;
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const rtl = getComputedStyle(el).direction === 'rtl';
    return min + (rtl ? 1 - x : x) * (max - min);
  };
  const seek = (v: number) => onSeek?.(clamp(v));
  const setDrag = (on: boolean) => {
    if (drag.current === on) return;
    drag.current = on;
    setDragging(on);
    onDragChange?.(on);
  };

  const props: HTMLAttributes<HTMLElement> = {
    role: 'slider',
    tabIndex: disabled ? -1 : 0,
    'aria-valuemin': min,
    'aria-valuemax': max,
    'aria-valuenow': Math.round(clamp(value) * 100) / 100,
    ...(valueText ? { 'aria-valuetext': valueText } : {}),
    ...(disabled ? { 'aria-disabled': true } : {}),
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (disabled) return;
      const v = at(e);
      seek(snap ? snap(v) : v);
      if (pressOnly) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setDrag(true);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (disabled) return;
      const v = at(e);
      onPoint?.(v);
      if (drag.current) seek(v);
    },
    onPointerUp: () => setDrag(false),
    onPointerCancel: () => setDrag(false),
    onPointerLeave: () => {
      if (!drag.current) onPoint?.(null);
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (disabled) return;
      const rtl = ref.current ? getComputedStyle(ref.current).direction === 'rtl' : false;
      let v: number | null = null;
      if (e.key === 'ArrowUp') v = value + step;
      else if (e.key === 'ArrowDown') v = value - step;
      else if (e.key === 'ArrowRight') v = value + (rtl ? -step : step);
      else if (e.key === 'ArrowLeft') v = value + (rtl ? step : -step);
      else if (e.key === 'PageUp') v = value + big;
      else if (e.key === 'PageDown') v = value - big;
      else if (e.key === 'Home') v = min;
      else if (e.key === 'End') v = max;
      if (v === null) return;
      e.preventDefault();
      seek(v);
    },
  };
  return { ref, props, dragging };
}
