/** DOM helpers of the checkbox blocks (animations that need measuring). Browser only. */
import { motionEasing, motionMs, prefersReducedMotion } from './motion';

export const reducedMotion = (): boolean =>
  prefersReducedMotion();

/** Slides a capsule's thumb under the checked button. `instant` skips the glide. */
export function placeThumb(seg: HTMLElement | null, thumb: HTMLElement | null, instant = false): void {
  if (!seg || !thumb) return;
  const on = seg.querySelector<HTMLElement>('[aria-checked="true"]');
  if (!on) {
    thumb.style.opacity = '0';
    return;
  }
  if (!on.offsetWidth) return;
  thumb.style.opacity = '';
  if (instant) thumb.style.transition = 'none';
  thumb.style.width = `${on.offsetWidth}px`;
  thumb.style.transform = `translateX(${on.offsetLeft}px)`;
  if (instant) {
    void thumb.offsetWidth;
    thumb.style.transition = '';
  }
}

/** Moves the capsule's thumb on resize too. Returns the cleanup. */
export function watchThumb(seg: HTMLElement | null, thumb: HTMLElement | null): () => void {
  placeThumb(seg, thumb, true);
  if (!seg || typeof ResizeObserver !== 'function') return () => undefined;
  const ro = new ResizeObserver(() => placeThumb(seg, thumb, true));
  ro.observe(seg);
  return () => ro.disconnect();
}

export interface FlightHandle {
  cancel: () => void;
}

/**
 * Flies a copy of `source` from where it is to the box `to` (a tile joining a stack):
 * x and y ride different curves for a gentle arc, the copy scales with y.
 * `onFinish` runs when it lands (not when cancelled).
 */
export function flyTile(source: HTMLElement, to: DOMRect, flyerClass: string, onFinish: () => void, duration?: number): FlightHandle {
  const ms = duration ?? motionMs(source, 'slowest');
  const a = source.getBoundingClientRect();
  const outer = document.createElement('div');
  outer.className = flyerClass;
  Object.assign(outer.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  const inner = source.cloneNode(true) as HTMLElement;
  inner.removeAttribute('id');
  Object.assign(inner.style, {
    transformOrigin: '0 0',
    margin: '0',
    width: `${a.width}px`,
    height: `${a.height}px`,
    borderRadius: getComputedStyle(source).borderRadius,
  });
  outer.appendChild(inner);
  document.body.appendChild(outer);
  const dx = to.left - a.left;
  const dy = to.top - a.top;
  const sc = to.width / a.width;
  const ax = outer.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: ms, easing: motionEasing(source, 'standard'), fill: 'forwards' });
  const ay = inner.animate([{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${dy}px) scale(${sc})` }], { duration: ms, easing: motionEasing(source, 'standard'), fill: 'forwards' });
  let done = false;
  const end = () => {
    if (done) return false;
    done = true;
    outer.remove();
    return true;
  };
  ax.onfinish = () => {
    if (end()) onFinish();
  };
  return {
    cancel: () => {
      ax.cancel();
      ay.cancel();
      end();
    },
  };
}
