let counter = 0;

/**
 * Generates a stable, unique ID for associating form labels with inputs.
 * In React 18+ prefer useId(); use this in Vue or outside React.
 */
export function generateId(prefix = 'orvain'): string {
  return `${prefix}-${++counter}`;
}

/**
 * Returns all focusable elements within a container.
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.closest('[hidden]') && !el.closest('[aria-hidden="true"]'),
  );
}

/* ── WAI-ARIA APG dialog: initial focus ────────────────────────────────── */

/** Marks a dialog's close (×) control: it never takes initial focus. */
const DIALOG_CLOSE_ATTR = 'data-dialog-close';

const FIELD_SELECTOR = [
  'input:not([type="hidden"])',
  'select',
  'textarea',
  '[contenteditable="true"]',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
  '[role="spinbutton"]',
].join(', ');

/** Where a dialog puts focus when it opens: an element, or a CSS selector resolved inside the dialog. */
export type DialogInitialFocus = HTMLElement | string | null | undefined;

/** An element, or the first focusable inside it when it is a wrapper (a field's root). */
function toFocusable(el: HTMLElement | null): HTMLElement | null {
  if (!el || el.matches(FOCUSABLE_SELECTOR)) return el;
  return el.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? el;
}

/**
 * Moves focus into a dialog that has just opened, per the APG dialog pattern:
 *
 * 1. `initialFocus`, when given;
 * 2. an element marked `data-autofocus` (an alert dialog's least destructive
 *    action, e.g. ConfirmModal's Cancel);
 * 3. the first form field;
 * 4. the first other control, skipping the close (×) button, which is the
 *    one action a user rarely wants first;
 * 5. the dialog itself (made programmatically focusable), so a screen reader
 *    starts at its name.
 *
 * Returns the element that received focus.
 */
export function focusDialogInitial(dialog: HTMLElement, initialFocus?: DialogInitialFocus): HTMLElement {
  const explicit = typeof initialFocus === 'string' ? dialog.querySelector<HTMLElement>(initialFocus) : initialFocus;
  const candidates = getFocusableElements(dialog).filter(
    (el) =>
      !el.closest(`[${DIALOG_CLOSE_ATTR}], [inert]`) &&
      el.getAttribute('aria-disabled') !== 'true',
  );
  const target =
    toFocusable(explicit ?? null) ??
    toFocusable(dialog.querySelector<HTMLElement>('[data-autofocus]')) ??
    candidates.find((el) => el.matches(FIELD_SELECTOR)) ??
    candidates[0] ??
    dialog;
  if (target === dialog && !dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
  target.focus();
  return target;
}

/**
 * Traps keyboard focus within `container`.
 * Returns a cleanup function to remove the listener.
 */
export function trapFocus(container: HTMLElement): () => void {
  const handler = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    const focusable = getFocusableElements(container);
    if (focusable.length === 0) return;

    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  container.addEventListener('keydown', handler);
  return () => container.removeEventListener('keydown', handler);
}

/** Announce a message to screen readers via an aria-live region. */
export function announce(
  message: string,
  politeness: 'polite' | 'assertive' = 'polite',
): void {
  const id = `orvain-live-${politeness}`;
  let region = document.getElementById(id);

  if (!region) {
    region = document.createElement('div');
    region.id = id;
    region.setAttribute('aria-live', politeness);
    region.setAttribute('aria-atomic', 'true');
    region.setAttribute('aria-relevant', 'additions');
    Object.assign(region.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      padding: '0',
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });
    document.body.appendChild(region);
  }

  // Toggle content to ensure screen readers re-announce identical messages
  region.textContent = '';
  requestAnimationFrame(() => {
    region!.textContent = message;
  });
}

/* ── WAI-ARIA APG menu: roving focus, arrows, Home/End, typeahead ─────── */

/** Selector for the enabled items of one `role="menu"` list. */
export const MENU_ITEM_SELECTOR =
  '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled), [role="menuitemcheckbox"]:not([aria-disabled="true"]):not(:disabled), [role="menuitemradio"]:not([aria-disabled="true"]):not(:disabled)';

/** The items that belong to `menu` itself (items of nested menus are skipped). */
export function getMenuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR)).filter(
    (el) => el.closest('[role="menu"]') === menu,
  );
}

/** Roving tabindex: `target` (or the current stop, or the first item) gets 0, the rest −1. */
export function setMenuRovingItem(menu: HTMLElement, target?: HTMLElement | null): HTMLElement | undefined {
  const items = getMenuItems(menu);
  const stop =
    (target && items.includes(target) ? target : undefined) ??
    items.find((el) => el.getAttribute('tabindex') === '0') ??
    items[0];
  items.forEach((el) => el.setAttribute('tabindex', el === stop ? '0' : '-1'));
  return stop;
}

/** Move focus to an item of `menu` (index wraps; `'first'` / `'last'` accepted). */
export function focusMenuItem(menu: HTMLElement, index: number | 'first' | 'last'): HTMLElement | undefined {
  const items = getMenuItems(menu);
  if (!items.length) return undefined;
  const i = index === 'first' ? 0 : index === 'last' ? items.length - 1 : (index + items.length) % items.length;
  const el = items[i];
  setMenuRovingItem(menu, el);
  el?.focus();
  return el;
}

/**
 * Handles the APG menu keys inside one `role="menu"`: ArrowDown / ArrowUp
 * (wrapping), Home / End, and single-character typeahead on the item text
 * (or `aria-label`). Returns true when the key was consumed. Submenu keys
 * (ArrowRight / ArrowLeft / Enter / Escape) are left to the caller.
 */
export function handleMenuKeydown(event: KeyboardEvent, menu: HTMLElement): boolean {
  const items = getMenuItems(menu);
  if (!items.length) return false;
  const current = items.indexOf(document.activeElement as HTMLElement);
  let target: number | null = null;
  switch (event.key) {
    case 'ArrowDown':
      target = current + 1;
      break;
    case 'ArrowUp':
      target = current < 0 ? items.length - 1 : current - 1;
      break;
    case 'Home':
      target = 0;
      break;
    case 'End':
      target = items.length - 1;
      break;
    default:
      if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const ch = event.key.toLowerCase();
        const order = [...items.slice(current + 1), ...items.slice(0, current + 1)];
        const hit = order.find((el) =>
          (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().toLowerCase().startsWith(ch),
        );
        if (hit) target = items.indexOf(hit);
      }
  }
  if (target === null) return false;
  event.preventDefault();
  focusMenuItem(menu, target);
  return true;
}

/* ── Submenu hover intent (delay + "safe triangle") ────────────────────── */

export interface SubmenuHoverIntentOptions {
  /** Rect of the open submenu panel, or null when none is open. */
  getSubmenuRect: () => { left: number; right: number; top: number; bottom: number } | null;
  /** Called with the row key to activate (null = a row without a submenu). */
  onActivate: (key: string | null) => void;
  /** Delay before the hovered row takes over (ms). */
  delay?: number;
  /** Longer delay while the pointer is heading for the open submenu (ms). */
  aimDelay?: number;
}

export interface SubmenuHoverIntent {
  /** Pointer moved over the menu (records the path). */
  move: (event: { clientX: number; clientY: number }) => void;
  /** Pointer entered a row (`key` = row with a submenu, null = plain row). */
  enter: (key: string | null) => void;
  /** Pointer reached the submenu: cancel any pending switch. */
  enterSubmenu: () => void;
  /** Cancel pending timers (unmount). */
  cancel: () => void;
}

type Pt = { x: number; y: number };

const sign = (p: Pt, a: Pt, b: Pt) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);
const inTriangle = (p: Pt, a: Pt, b: Pt, c: Pt) => {
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};

/**
 * Hover-to-open for side submenus. A row takes over after `delay`; while the
 * pointer moves inside the triangle between where it was and the near edge of
 * the open submenu (it is "aiming" at it), the switch waits for `aimDelay` and
 * re-checks, so crossing other rows on the way does not close the submenu.
 * Framework-agnostic: React and Vue feed it pointer events.
 */
export function createSubmenuHoverIntent({
  getSubmenuRect,
  onActivate,
  delay = 120,
  aimDelay = 300,
}: SubmenuHoverIntentOptions): SubmenuHoverIntent {
  const path: Pt[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: string | null | undefined;

  const aiming = () => {
    const rect = getSubmenuRect();
    const cur = path[path.length - 1];
    const from = path[0];
    if (!rect || !cur || !from || from === cur) return false;
    const right = rect.left >= cur.x;
    const edgeX = right ? rect.left : rect.right;
    return inTriangle(cur, from, { x: edgeX, y: rect.top }, { x: edgeX, y: rect.bottom });
  };

  const cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };

  const schedule = () => {
    cancel();
    const last = path[path.length - 1];
    timer = setTimeout(
      () => {
        timer = undefined;
        const now = path[path.length - 1];
        // Still heading for the submenu and still moving: wait a bit more.
        if (now !== last && aiming()) {
          schedule();
          return;
        }
        if (pending !== undefined) onActivate(pending);
        pending = undefined;
      },
      aiming() ? aimDelay : delay,
    );
  };

  return {
    move: (e) => {
      path.push({ x: e.clientX, y: e.clientY });
      if (path.length > 4) path.shift();
    },
    enter: (key) => {
      pending = key;
      schedule();
    },
    enterSubmenu: () => {
      pending = undefined;
      cancel();
    },
    cancel,
  };
}

/**
 * Sideways-scrolling strip with a hidden scrollbar: a vertical mouse wheel
 * scrolls it horizontally, and `data-scroll-end` is set while it cannot
 * scroll further right (so a right-edge fade can drop away). Returns cleanup.
 */
export function bindHorizontalStrip(strip: HTMLElement): () => void {
  const sync = () => {
    const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
    if (end) strip.dataset.scrollEnd = '';
    else delete strip.dataset.scrollEnd;
  };
  const onWheel = (e: { deltaX: number; deltaY: number; preventDefault: () => void }) => {
    if (strip.scrollWidth <= strip.clientWidth || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = strip.scrollWidth - strip.clientWidth;
    const next = Math.max(0, Math.min(max, strip.scrollLeft + e.deltaY));
    if (next === strip.scrollLeft) return; // at an end: let the page scroll
    e.preventDefault();
    strip.scrollLeft = next;
  };
  sync();
  strip.addEventListener('scroll', sync, { passive: true });
  strip.addEventListener('wheel', onWheel, { passive: false });
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
  ro?.observe(strip);
  return () => {
    strip.removeEventListener('scroll', sync);
    strip.removeEventListener('wheel', onWheel);
    ro?.disconnect();
  };
}

/**
 * Marks which ends of a sideways-scrolling element still hide content:
 * `data-more-start` / `data-more-end` are set while it can scroll further
 * that way (direction-aware, so they follow `dir="rtl"`), and
 * `--scrollbar-size` holds the height of its scrollbar (0px for overlay
 * scrollbars), so an edge fade can leave the scrollbar alone. Returns cleanup.
 */
export function bindScrollEdges(el: HTMLElement): () => void {
  const sync = () => {
    // RTL scrollLeft runs from 0 to negative values: |scrollLeft| is the distance from the start.
    const fromStart = Math.abs(el.scrollLeft);
    const hidden = el.scrollWidth - el.clientWidth;
    el.toggleAttribute('data-more-start', fromStart > 1);
    el.toggleAttribute('data-more-end', hidden - fromStart > 1);
  };
  const measure = () => {
    const { borderTopWidth, borderBottomWidth } = getComputedStyle(el);
    const bar = el.offsetHeight - el.clientHeight - parseFloat(borderTopWidth) - parseFloat(borderBottomWidth);
    el.style.setProperty('--scrollbar-size', `${Math.max(0, bar)}px`);
    sync();
  };
  measure();
  el.addEventListener('scroll', sync, { passive: true });
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
  ro?.observe(el);
  // Content changes (another month, more days) can change the scroll width without resizing the strip.
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(measure) : null;
  mo?.observe(el, { childList: true });
  return () => {
    el.removeEventListener('scroll', sync);
    ro?.disconnect();
    mo?.disconnect();
    el.style.removeProperty('--scrollbar-size');
  };
}

/**
 * Arrow-key movement between the columns of a panel of links (e.g. a mega
 * menu). `columns` are the column containers in reading order; Up / Down move
 * within the focused column, Left / Right jump to the neighbouring column's
 * link nearest in height. Tab is untouched. Returns true when it moved focus.
 */
export function handleColumnArrowKeys(event: KeyboardEvent, columns: HTMLElement[]): boolean {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
  const key = event.key;
  if (key !== 'ArrowUp' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowRight') return false;
  const current = document.activeElement as HTMLElement | null;
  if (!current) return false;
  const links = (col: HTMLElement) =>
    getFocusableElements(col).filter((el) => el.getClientRects().length > 0);
  const ci = columns.findIndex((c) => c.contains(current));
  if (ci < 0) return false;
  const own = links(columns[ci]!);
  const i = own.indexOf(current);
  if (i < 0) return false;
  let target: HTMLElement | undefined;
  if (key === 'ArrowDown') target = own[i + 1];
  else if (key === 'ArrowUp') target = own[i - 1];
  else {
    const step = key === 'ArrowRight' ? 1 : -1;
    const y = current.getBoundingClientRect().top;
    for (let c = ci + step; c >= 0 && c < columns.length && !target; c += step) {
      const cand = links(columns[c]!);
      target = cand.reduce<HTMLElement | undefined>((best, el) => {
        if (!best) return el;
        const d = Math.abs(el.getBoundingClientRect().top - y);
        return d < Math.abs(best.getBoundingClientRect().top - y) ? el : best;
      }, undefined);
    }
  }
  if (!target) return false;
  event.preventDefault();
  target.focus();
  return true;
}
