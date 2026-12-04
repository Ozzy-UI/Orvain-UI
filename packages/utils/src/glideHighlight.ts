/**
 * One highlight layer that glides to the row under the pointer, the focused row, or (for
 * tab rows) the selected one, instead of every row painting its own hover surface.
 * Framework-neutral: React and Vue each render the layer element and call
 * {@link attachGlideHighlight} once the host is in the DOM.
 */

export interface GlideHighlightOptions {
  /** CSS selector of the rows the layer can sit behind, e.g. `[role^="menuitem"]`. */
  items: string;
  /** CSS selector of the row the layer rests on when nothing is hovered or focused (tabs: `[aria-selected="true"]`). Omit for menus: the layer hides. */
  rest?: string | undefined;
  /** CSS selector of rows that never take the layer because they already own a persistent surface (a selected vertical tab). */
  skip?: string | undefined;
}

const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The offset of `el` inside `host` in layout pixels (unaffected by transforms such as an open animation). */
function offsetWithin(el: HTMLElement, host: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== host) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return n === host ? { x, y } : null;
}

/**
 * Wires `layer` (an absolutely positioned, aria-hidden element inside `host`) to the rows of
 * `host`. Returns a cleanup. Motion is the blocks' PopMenu glide: 220ms standard easing on
 * transform / width / height, 120ms opacity; the layer jumps (no animation) on first show, after a
 * resize and under `prefers-reduced-motion`. Keyboard focus is untouched: the row keeps its own
 * focus ring, the layer is only a background.
 */
export function attachGlideHighlight(host: HTMLElement, layer: HTMLElement, options: GlideHighlightOptions): () => void {
  const { items, rest, skip } = options;
  let hovered: HTMLElement | null = null;
  let focused: HTMLElement | null = null;
  let shown = false;

  let restoredPosition = false;
  if (getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
    restoredPosition = true;
  }

  const usable = (el: HTMLElement | null): el is HTMLElement =>
    !!el &&
    host.contains(el) &&
    !el.matches(':disabled, [aria-disabled="true"]') &&
    !(skip && el.matches(skip)) &&
    el.offsetParent !== null;

  const rowOf = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>(items) : null;
    return el && host.contains(el) ? el : null;
  };

  const hide = () => {
    shown = false;
    layer.removeAttribute('data-on');
  };

  const update = (still = false) => {
    const target = usable(hovered)
      ? hovered
      : usable(focused)
        ? focused
        : rest
          ? (host.querySelector<HTMLElement>(rest) ?? null)
          : null;
    if (!usable(target)) return hide();
    const at = offsetWithin(target, host);
    if (!at) return hide();
    const jump = still || !shown || reducedMotion();
    if (jump) layer.setAttribute('data-still', '');
    layer.style.transform = `translate(${at.x}px, ${at.y}px)`;
    layer.style.width = `${target.offsetWidth}px`;
    layer.style.height = `${target.offsetHeight}px`;
    // The row's own radius; a square row (line tabs) takes the layer's default radius.
    const radius = getComputedStyle(target).borderRadius;
    layer.style.borderRadius = parseFloat(radius) > 0 ? radius : '';
    layer.setAttribute('data-on', '');
    if (jump) {
      void layer.offsetWidth;
      layer.removeAttribute('data-still');
    }
    shown = true;
  };

  const onOver = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const row = rowOf(e.target);
    if (row !== hovered) {
      hovered = row;
      update();
    }
  };
  const onLeave = () => {
    hovered = null;
    update();
  };
  const onFocusIn = (e: FocusEvent) => {
    focused = rowOf(e.target);
    update();
  };
  const onFocusOut = (e: FocusEvent) => {
    if (e.relatedTarget instanceof Node && host.contains(e.relatedTarget)) return;
    focused = null;
    update();
  };

  host.addEventListener('pointerover', onOver);
  host.addEventListener('pointerleave', onLeave);
  host.addEventListener('focusin', onFocusIn);
  host.addEventListener('focusout', onFocusOut);

  const active = host.ownerDocument.activeElement;
  focused = host.contains(active) ? rowOf(active) : null;

  const mo =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver((records) => update(records.some((r) => r.type === 'childList')));
  mo?.observe(host, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['aria-selected', 'aria-current', 'aria-checked', 'aria-disabled', 'disabled'],
  });
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => update(true));
  ro?.observe(host);

  update(true);

  return () => {
    host.removeEventListener('pointerover', onOver);
    host.removeEventListener('pointerleave', onLeave);
    host.removeEventListener('focusin', onFocusIn);
    host.removeEventListener('focusout', onFocusOut);
    mo?.disconnect();
    ro?.disconnect();
    hide();
    if (restoredPosition) host.style.removeProperty('position');
  };
}
