import { useCallback, useEffect, useRef, type FocusEvent, type PointerEvent } from 'react';

/**
 * One highlight that slides to the row under the pointer or keyboard focus.
 * Rows carry `data-lrow` (and `data-danger` for a red wash; `data-nav` for the arrow keys). Spread `boxProps`
 * on the container, render `<span ref={hlRef} className={styles.hl} aria-hidden />`
 * as its first child (any element), and call `refresh()` after rows resize or move.
 */
export function useSlidingHighlight() {
  const boxRef = useRef<HTMLElement | null>(null);
  const hlRef = useRef<HTMLElement | null>(null);
  const cur = useRef<HTMLElement | null>(null);

  const hide = useCallback(() => {
    hlRef.current?.removeAttribute('data-on');
    cur.current = null;
  }, []);

  const show = useCallback(
    (el: HTMLElement | null | undefined) => {
      const box = boxRef.current;
      const hl = hlRef.current;
      if (!el || !box || !hl || !el.isConnected || !box.contains(el) || !el.offsetWidth) {
        hide();
        return;
      }
      const b = box.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const first = !hl.hasAttribute('data-on');
      if (first) hl.style.transition = 'none';
      hl.style.width = `${r.width}px`;
      hl.style.height = `${r.height}px`;
      hl.style.transform = `translate(${r.left - b.left + box.scrollLeft}px, ${r.top - b.top + box.scrollTop}px)`;
      if (el.hasAttribute('data-danger')) hl.setAttribute('data-danger', '');
      else hl.removeAttribute('data-danger');
      if (first) {
        void hl.offsetWidth;
        hl.style.transition = '';
      }
      hl.setAttribute('data-on', '');
      cur.current = el;
    },
    [hide],
  );

  const refresh = useCallback(() => {
    if (cur.current?.isConnected) show(cur.current);
    else hide();
  }, [show, hide]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return undefined;
    // Follow the row when the list is resized; while hidden, drop the old box so a width left over
    // from a wider layout never widens the list's scroll area.
    const ro = new ResizeObserver(() => {
      if (cur.current) return show(cur.current);
      const hl = hlRef.current;
      hl?.style.removeProperty('width');
      hl?.style.removeProperty('height');
      hl?.style.removeProperty('transform');
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, [show]);

  const rowOf = (target: EventTarget | null) => (target as HTMLElement | null)?.closest?.<HTMLElement>('[data-lrow]') ?? null;
  const focused = () => {
    const f = document.activeElement as HTMLElement | null;
    return f && boxRef.current?.contains(f) && f.matches('[data-lrow]') && f.matches(':focus-visible') ? f : null;
  };

  const boxProps = {
    onPointerOver: (e: PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'touch') return;
      const el = rowOf(e.target);
      if (el && boxRef.current?.contains(el)) show(el);
    },
    onPointerLeave: () => {
      const f = focused();
      if (f) show(f);
      else hide();
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      const el = rowOf(e.target);
      if (el && el === e.target && el.matches(':focus-visible')) show(el);
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      if (!boxRef.current?.contains(e.relatedTarget as Node | null) && !boxRef.current?.matches(':hover')) hide();
    },
  };

  return { boxRef, hlRef, boxProps, show, hide, refresh, current: () => cur.current };
}

/** ↑ ↓ Home End between the rows (`[data-nav]`) of a container that are visible and tabbable. */
export function rowArrows(box: HTMLElement | null, key: string, active: Element | null): HTMLElement | null {
  if (!box || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return null;
  const rows = Array.from(box.querySelectorAll<HTMLElement>('[data-nav]')).filter((x) => x.tabIndex >= 0 && !x.closest('[inert]'));
  const i = rows.indexOf(active as HTMLElement);
  if (i < 0) return null;
  const n = key === 'ArrowDown' ? Math.min(i + 1, rows.length - 1) : key === 'ArrowUp' ? Math.max(i - 1, 0) : key === 'Home' ? 0 : rows.length - 1;
  return rows[n] ?? null;
}
