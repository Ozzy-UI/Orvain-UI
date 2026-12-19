import { motionTiming } from '../motion';
import { taReducedMotion } from '../textAreas/store';

/**
 * An emoji that flies from the action pill into its reaction chip: a copy of the
 * pill's emoji travels over the thread while the chip's own emoji waits hidden, then
 * shows. It only moves; no scale. Reduced motion places it without the flight. Browser-only; it clones a node
 * that is already drawn and builds no markup.
 */
export function feedFlyEmoji(host: HTMLElement, from: Element, target: HTMLElement, onLand?: () => void) {
  if (taReducedMotion() || typeof target.animate !== 'function') {
    onLand?.();
    return;
  }
  const f = from.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!f.width || !to.width) {
    onLand?.();
    return;
  }
  const hr = host.getBoundingClientRect();
  target.style.visibility = 'hidden';
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.dataset.flight = '';
  ghost.style.cssText = `position:absolute;left:${f.left - hr.left + host.scrollLeft}px;top:${f.top - hr.top + host.scrollTop}px;width:${f.width}px;height:${f.height}px;z-index:30;pointer-events:none`;
  host.append(ghost);
  const a = ghost.animate([{ transform: 'none' }, { transform: `translate(${to.left - f.left}px, ${to.top - f.top}px)` }], motionTiming(ghost, 'slow', 'standard', { fill: 'forwards' }));
  const done = () => {
    ghost.remove();
    target.style.visibility = '';
    onLand?.();
  };
  a.onfinish = done;
  a.oncancel = done;
}
