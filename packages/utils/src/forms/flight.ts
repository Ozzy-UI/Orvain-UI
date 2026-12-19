import { motionTiming } from '../motion';
import { taReducedMotion } from '../textAreas/store';

/**
 * A message bubble that lifts out of the field and lands in the thread: a copy of the real bubble
 * travels over `host` from where the text was (`from`) while the real one waits, then it shows.
 * Reduced motion skips the flight. Browser-only; copies the node, never builds markup.
 */
export function formFlyBubble(host: HTMLElement, from: DOMRect, target: HTMLElement, onLand?: () => void) {
  if (taReducedMotion() || typeof target.animate !== 'function') {
    onLand?.();
    return;
  }
  const hr = host.getBoundingClientRect();
  const tr = target.getBoundingClientRect();
  const prev = target.style.visibility;
  target.style.visibility = 'hidden';
  const g = target.cloneNode(true) as HTMLElement;
  g.setAttribute('aria-hidden', 'true');
  g.dataset.flight = '';
  g.removeAttribute('id');
  const cs = getComputedStyle(target);
  g.style.cssText = `position:absolute;margin:0;left:${tr.left - hr.left}px;top:${tr.top - hr.top}px;width:${tr.width}px;z-index:30;pointer-events:none;visibility:visible;transform-origin:0 0;background:${cs.backgroundColor};color:${cs.color}`;
  host.append(g);
  const dx = from.left - tr.left;
  const dy = from.top - tr.top;
  const a = g.animate(
    [
      { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.4, borderRadius: '12px' },
      { transform: 'none', opacity: 1, borderRadius: cs.borderRadius },
    ],
    motionTiming(g, 'slowest', 'standard', { fill: 'forwards' }),
  );
  const done = () => {
    g.remove();
    target.style.visibility = prev;
    onLand?.();
  };
  a.onfinish = done;
  a.oncancel = done;
}
