import { useEffect, useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { closestScroller, cssEscape, keepInView } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { useGlider } from './hooks';

export interface GlideHostProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'className'
> {
  children: ReactNode;
  className?: string;
  itemSelector: string;
  follow?: boolean;
  /** The index (among `itemSelector` rows) the highlight sits on; -1 hides it. */
  activeIndex?: number;
  /** Keep the active row in view (keyboard). */
  scroll?: boolean;
  /** The `data-key` of the row the highlight sits on (a combobox's active descendant); null hides it. */
  activeKey?: string | null;
}

/** A highlight host: one highlight that slides to the row under the pointer or focus (`follow`), or to the row with `activeKey`. */
export function GlideHost({
  children,
  className,
  itemSelector,
  follow = false,
  activeKey,
  activeIndex,
  scroll = false,
  ...rest
}: GlideHostProps) {
  const host = useRef<HTMLDivElement | null>(null);
  const gl = useRef<HTMLSpanElement>(null);
  const api = useGlider(host, gl, { itemSelector, onClass: styles.glOn!, follow }, true);
  const first = useRef(true);
  useEffect(() => {
    if (follow || !host.current) return;
    let el: HTMLElement | null | undefined = null;
    if (activeKey !== undefined)
      el = activeKey
        ? host.current.querySelector<HTMLElement>(`[data-key="${cssEscape(activeKey)}"]`)
        : null;
    else if (activeIndex !== undefined)
      el = host.current.querySelectorAll<HTMLElement>(itemSelector).item(activeIndex);
    if (el) {
      api.current?.to(el, first.current);
      first.current = false;
      const sc = scroll ? closestScroller(host.current) : null;
      if (sc) keepInView(sc, el);
    } else api.current?.off();
  });
  return (
    <div ref={host} className={clsx(styles.gh, className)} {...rest}>
      <span ref={gl} className={styles.gl} aria-hidden="true" />
      {children}
    </div>
  );
}
