import { onBeforeUnmount, onMounted } from 'vue';

/**
 * One highlight that slides to the row under the pointer or keyboard focus.
 * Rows carry `data-lrow` (and `data-danger` for a red wash; `data-nav` for the
 * arrow keys). Bind `:ref="hl.setBox"` and the four handlers on the container,
 * render `<span :ref="hl.setHl" :class="styles.hl" aria-hidden="true" />` as
 * its first child, and call `refresh()` after rows resize or move.
 */
export function useSlidingHighlight() {
  let box: HTMLElement | null = null;
  let hl: HTMLElement | null = null;
  let cur: HTMLElement | null = null;
  let ro: ResizeObserver | undefined;

  const hide = () => {
    hl?.removeAttribute('data-on');
    cur = null;
  };
  const show = (el: HTMLElement | null | undefined) => {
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
    cur = el;
  };
  const refresh = () => {
    if (cur?.isConnected) show(cur);
    else hide();
  };

  onMounted(() => {
    if (box && typeof ResizeObserver !== 'undefined') {
      // Follow the row when the list is resized; while hidden, drop the old box so a width left over
      // from a wider layout never widens the list's scroll area.
      ro = new ResizeObserver(() => {
        if (cur) return show(cur);
        hl?.style.removeProperty('width');
        hl?.style.removeProperty('height');
        hl?.style.removeProperty('transform');
      });
      ro.observe(box);
    }
  });
  onBeforeUnmount(() => ro?.disconnect());

  const rowOf = (target: EventTarget | null) => (target as HTMLElement | null)?.closest?.<HTMLElement>('[data-lrow]') ?? null;
  const focused = () => {
    const f = document.activeElement as HTMLElement | null;
    return f && box?.contains(f) && f.matches('[data-lrow]') && f.matches(':focus-visible') ? f : null;
  };

  return {
    setBox: (el: unknown) => {
      box = el instanceof HTMLElement ? el : null;
    },
    setHl: (el: unknown) => {
      hl = el instanceof HTMLElement ? el : null;
    },
    box: () => box,
    show,
    hide,
    refresh,
    current: () => cur,
    onPointerover(e: PointerEvent) {
      if (e.pointerType === 'touch') return;
      const el = rowOf(e.target);
      if (el && box?.contains(el)) show(el);
    },
    onPointerleave() {
      const f = focused();
      if (f) show(f);
      else hide();
    },
    onFocusin(e: FocusEvent) {
      const el = rowOf(e.target);
      if (el && el === e.target && el.matches(':focus-visible')) show(el);
    },
    onFocusout(e: FocusEvent) {
      if (!box?.contains(e.relatedTarget as Node | null) && !box?.matches(':hover')) hide();
    },
  };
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
