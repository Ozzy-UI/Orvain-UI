import { useRef } from 'react';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

/**
 * Slides the active tab's indicator in from where the previous tab's sat.
 *
 * Each HorizontalTabItem draws its own indicator, so a selection change mounts a
 * new one under the new tab. Both tab elements are still in the DOM here, so
 * the offset between them is exact; the indicator then plays a CSS animation
 * (`[data-sliding]` in HorizontalTabItem.module.css) from that offset back to its
 * resting place. The indicator spans its tab's full width, so the width ratio
 * of the two tabs is the starting scale.
 */
export function slideTabIndicator(from: Element | null | undefined, to: Element | null | undefined) {
  const indicator = to?.querySelector<HTMLElement>('[data-tab-indicator]');
  if (!from || !to || !indicator) return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || !b.width) return;
  indicator.style.setProperty('--tab-indicator-from-x', `${a.left - b.left}px`);
  indicator.style.setProperty('--tab-indicator-from-y', `${a.top - b.top}px`);
  indicator.style.setProperty('--tab-indicator-from-scale', String(a.width / b.width));
  indicator.setAttribute('data-sliding', '');
}

/** Runs {@link slideTabIndicator} whenever `active` changes. */
export function useTabIndicatorSlide(items: { readonly current: readonly (Element | null)[] }, active: number) {
  const previous = useRef(active);
  useIsomorphicLayoutEffect(() => {
    const from = previous.current;
    previous.current = active;
    if (from !== active) slideTabIndicator(items.current[from], items.current[active]);
  }, [active, items]);
}
