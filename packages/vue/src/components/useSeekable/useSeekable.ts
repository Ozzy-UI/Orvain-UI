import { computed, ref, shallowRef, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';

export interface UseSeekableOptions {
  /** Where it is now, from `min` to `max`. */
  value: MaybeRefOrGetter<number>;
  /** Default 0. */
  min?: MaybeRefOrGetter<number> | undefined;
  /** The end of the range (a duration, 1 for a volume). */
  max: MaybeRefOrGetter<number>;
  /** Arrow keys move this much. Default 5. */
  step?: MaybeRefOrGetter<number> | undefined;
  /** Page Up / Down move this much. Default `step` times 6. */
  bigStep?: MaybeRefOrGetter<number> | undefined;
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
  valueText?: MaybeRefOrGetter<string | undefined> | undefined;
  disabled?: MaybeRefOrGetter<boolean | undefined> | undefined;
}

export interface UseSeekableResult {
  /** Bind as the template ref of the track element the pointer positions are measured against. */
  el: Ref<HTMLElement | null>;
  /** `v-bind` it on the same element: role, tabindex, ARIA, pointer and key handlers. */
  props: ComputedRef<Record<string, unknown>>;
  dragging: Ref<boolean>;
}

/**
 * useSeekable — everything a media slider needs: a press or drag anywhere on
 * the track seeks (pointer capture, flipped in right-to-left), the arrow keys
 * move by `step` (Left and Right swap in right-to-left), Home / End jump to
 * the ends and Page Up / Down by `bigStep`. Returns the attributes of a
 * `role="slider"` element; the owner draws the track.
 */
export function useSeekable(o: UseSeekableOptions): UseSeekableResult {
  const el = shallowRef<HTMLElement | null>(null);
  const dragging = ref(false);
  let drag = false;
  const min = () => toValue(o.min) ?? 0;
  const max = () => toValue(o.max);
  const step = () => toValue(o.step) ?? 5;
  const big = () => toValue(o.bigStep) ?? step() * 6;
  const clamp = (v: number) => Math.min(max(), Math.max(min(), v));

  const at = (e: PointerEvent) => {
    const node = el.value;
    const r = node?.getBoundingClientRect();
    if (!node || !r || !r.width) return min();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const rtl = getComputedStyle(node).direction === 'rtl';
    return min() + (rtl ? 1 - x : x) * (max() - min());
  };
  const seek = (v: number) => o.onSeek?.(clamp(v));
  const setDrag = (on: boolean) => {
    if (drag === on) return;
    drag = on;
    dragging.value = on;
    o.onDragChange?.(on);
  };

  const props = computed<Record<string, unknown>>(() => {
    const disabled = !!toValue(o.disabled);
    const text = toValue(o.valueText);
    const now = toValue(o.value);
    return {
      role: 'slider',
      tabindex: disabled ? -1 : 0,
      'aria-valuemin': min(),
      'aria-valuemax': max(),
      'aria-valuenow': Math.round(clamp(now) * 100) / 100,
      ...(text ? { 'aria-valuetext': text } : {}),
      ...(disabled ? { 'aria-disabled': true } : {}),
      onPointerdown: (e: PointerEvent) => {
        if (disabled) return;
        const v = at(e);
        seek(o.snap ? o.snap(v) : v);
        if (o.pressOnly) return;
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        setDrag(true);
      },
      onPointermove: (e: PointerEvent) => {
        if (disabled) return;
        const v = at(e);
        o.onPoint?.(v);
        if (drag) seek(v);
      },
      onPointerup: () => setDrag(false),
      onPointercancel: () => setDrag(false),
      onPointerleave: () => {
        if (!drag) o.onPoint?.(null);
      },
      onKeydown: (e: KeyboardEvent) => {
        if (disabled) return;
        const rtl = el.value ? getComputedStyle(el.value).direction === 'rtl' : false;
        const s = step();
        const cur = toValue(o.value);
        let v: number | null = null;
        if (e.key === 'ArrowUp') v = cur + s;
        else if (e.key === 'ArrowDown') v = cur - s;
        else if (e.key === 'ArrowRight') v = cur + (rtl ? -s : s);
        else if (e.key === 'ArrowLeft') v = cur + (rtl ? s : -s);
        else if (e.key === 'PageUp') v = cur + big();
        else if (e.key === 'PageDown') v = cur - big();
        else if (e.key === 'Home') v = min();
        else if (e.key === 'End') v = max();
        if (v === null) return;
        e.preventDefault();
        seek(v);
      },
    };
  });
  return { el, props, dragging };
}
