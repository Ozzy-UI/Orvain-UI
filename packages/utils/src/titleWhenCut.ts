/**
 * Pointer-enter handler that shows an element's own text as a native tooltip only while that text
 * is cut off (ellipsis or clipping). A title on text that already shows in full only repeats it.
 *
 * React: `<span onPointerEnter={titleWhenCut}>` · Vue: `<span @pointerenter="titleWhenCut">`
 */
export function titleWhenCut(event: { currentTarget: EventTarget | null }): void {
  const el = event.currentTarget;
  if (!(el instanceof HTMLElement)) return;
  const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ');
  const cut = [el, ...Array.from(el.querySelectorAll<HTMLElement>('*'))].some((n) => n.scrollWidth > n.clientWidth + 1);
  if (text && cut) el.title = text;
  else el.removeAttribute('title');
}
