import { motionTiming } from '../motion';
import { taReducedMotion } from './store';

/**
 * A face that flies from where it was picked into its place (the audience stack): a
 * copy travels over the block while the real one waits, then pops in. Reduced motion
 * skips the flight. Browser-only.
 */
export function taFlyFace(host: HTMLElement, from: DOMRect, target: HTMLElement, face: { src?: string | undefined; letter: string }, onLand?: () => void) {
  if (taReducedMotion() || typeof target.animate !== 'function') {
    onLand?.();
    return;
  }
  const hr = host.getBoundingClientRect();
  const tr = target.getBoundingClientRect();
  target.style.visibility = 'hidden';
  const g = document.createElement('span');
  g.setAttribute('aria-hidden', 'true');
  g.dataset.flight = '';
  g.style.cssText = `position:absolute;left:${from.left - hr.left}px;top:${from.top - hr.top}px;width:${from.width}px;height:${from.height}px;border-radius:50%;overflow:hidden;z-index:5;pointer-events:none;transform-origin:0 0;background:inherit`;
  if (face.src) {
    const img = document.createElement('img');
    img.src = face.src;
    img.alt = '';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
    g.append(img);
  } else g.textContent = face.letter;
  host.append(g);
  const dx = tr.left - from.left;
  const dy = tr.top - from.top;
  const s = tr.width / from.width;
  const a = g.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }], motionTiming(g, 'slowest', 'standard', { fill: 'forwards' }));
  const done = () => {
    g.remove();
    target.style.visibility = '';
    onLand?.();
  };
  a.onfinish = done;
  a.oncancel = done;
}
