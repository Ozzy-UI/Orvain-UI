/**
 * Small DOM motions the views share: the stack's layout, the island's morph. They move nodes with styles and
 * classes the view hands over; they draw nothing.
 */
import { motionEasing, motionMs } from '../motion';
import { raf2, reducedMotion } from './clock';

/** Lays the toasts of a stack out: newest in front with two tucked behind, or fanned out. Returns the stack's height. */
export function layoutToastStack(
  els: HTMLElement[],
  expanded: boolean,
  cls: { behind: string; hide: string },
): number {
  if (!els.length) return 0;
  els.forEach((e) => {
    e.style.height = '';
  });
  const hs = els.map((e) => e.offsetHeight);
  if (expanded) {
    let y = 0;
    els.forEach((el, k) => {
      el.style.transform = `translateY(${-y}px)`;
      el.style.zIndex = String(50 - k);
      el.classList.remove(cls.behind, cls.hide);
      el.style.opacity = '';
      y += (hs[k] ?? 0) + 8;
    });
    return y - 8;
  }
  const fh = hs[0] ?? 0;
  els.forEach((el, k) => {
    el.style.transform = `translateY(${-k * 10}px) scale(${1 - k * 0.05})`;
    el.style.zIndex = String(50 - k);
    if (k > 0) el.style.height = `${fh}px`;
    el.classList.toggle(cls.behind, k > 0);
    el.classList.toggle(cls.hide, k > 2);
    el.style.opacity = k > 2 ? '0' : '';
  });
  return fh + Math.min(els.length - 1, 2) * 10;
}

/** The island pill grows or shrinks from its old size to its new one while its content changes. */
export function morphPill(p: HTMLElement, w0: number, h0: number, text: HTMLElement | null): () => void {
  const w1 = p.offsetWidth;
  const h1 = p.offsetHeight;
  if (reducedMotion() || (Math.abs(w1 - w0) <= 1 && Math.abs(h1 - h0) <= 1)) return () => {};
  p.style.overflow = 'hidden';
  p.style.width = `${w0}px`;
  p.style.height = `${h0}px`;
  const ms = motionMs(p, 'slower');
  const ease = motionEasing(p, 'standard');
  p.style.transition = `width ${ms}ms ${ease}, height ${ms}ms ${ease}`;
  const kids = [...p.children] as HTMLElement[];
  kids.forEach((c) => {
    c.style.flexShrink = '0';
  });
  if (text) text.style.width = `${text.getBoundingClientRect().width}px`;
  raf2(() => {
    p.style.width = `${w1}px`;
    p.style.height = `${h1}px`;
  });
  const id = setTimeout(() => {
    p.style.width = '';
    p.style.height = '';
    p.style.overflow = '';
    p.style.transition = '';
    kids.forEach((c) => {
      c.style.flexShrink = '';
    });
    if (text) text.style.width = '';
  }, ms + motionMs(p, 'instant'));
  return () => clearTimeout(id);
}
