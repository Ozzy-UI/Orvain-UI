/**
 * The DOM helpers the dropdown blocks share: the sliding highlight, scrolling a row
 * into view, the mark that flies from a row into the field, a size observer for the
 * phone sheet, and the ⌘ K registry. Browser-only; every function is a no-op without
 * a document.
 */

export interface GliderApi {
  /** Slides the highlight to `el` (or jumps there when `snap`). */
  to: (el: HTMLElement | null, snap?: boolean) => void;
  /** Hides the highlight. */
  off: () => void;
  /** Removes the listeners. */
  destroy: () => void;
}

export interface GliderOptions {
  /** CSS selector of the rows the highlight can sit on. */
  itemSelector: string;
  /** The class that shows the highlight. */
  onClass: string;
  /** Follow the pointer and focus over the rows (menus). Select-style lists drive it with `to`. */
  follow?: boolean;
}

/** The offset of `el` from the padding box of `host`, in layout pixels. */
function offsetWithin(el: HTMLElement, host: HTMLElement): { x: number; y: number } {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== host) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/** One highlight that slides to the row you point at, or that has focus. */
export function attachDropdownGlider(host: HTMLElement, gl: HTMLElement, opts: GliderOptions): GliderApi {
  const reduced = () =>
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const to = (el: HTMLElement | null, snap = false) => {
    if (!el) {
      gl.classList.remove(opts.onClass);
      return;
    }
    // Layout pixels (offsets), not screen pixels: a block drawn through a scale transform keeps its own geometry.
    const at = offsetWithin(el, host);
    const was = gl.classList.contains(opts.onClass);
    const jump = snap || !was || reduced();
    if (jump) gl.style.transition = 'none';
    gl.style.width = `${el.offsetWidth}px`;
    gl.style.height = `${el.offsetHeight}px`;
    gl.style.transform = `translate(${at.x}px, ${at.y}px)`;
    if (jump) {
      void gl.offsetWidth;
      gl.style.transition = '';
    }
    gl.classList.add(opts.onClass);
  };
  const off = () => gl.classList.remove(opts.onClass);
  const item = (t: EventTarget | null) => {
    const el = (t as Element | null)?.closest?.(opts.itemSelector) as HTMLElement | null;
    return el && host.contains(el) ? el : null;
  };
  const listeners: [string, (e: Event) => void][] = [];
  if (opts.follow) {
    listeners.push(
      ['pointerover', (e) => to(item(e.target))],
      [
        'pointerleave',
        () => {
          const f = document.activeElement;
          if (f && host.contains(f) && f.matches(opts.itemSelector)) to(f as HTMLElement);
          else off();
        },
      ],
      ['focusin', (e) => to(item(e.target))],
      [
        'focusout',
        (e) => {
          if (!host.contains((e as FocusEvent).relatedTarget as Node | null)) off();
        },
      ],
    );
    listeners.forEach(([n, f]) => host.addEventListener(n, f));
  }
  return { to, off, destroy: () => listeners.forEach(([n, f]) => host.removeEventListener(n, f)) };
}

/** Scrolls `scroller` the least that shows `el`, with a 6px margin (layout pixels, so a scaled block works too). */
export function keepInView(scroller: HTMLElement, el: HTMLElement | null) {
  if (!el || scroller.scrollHeight <= scroller.clientHeight) return;
  const a = scroller.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const k = scroller.offsetHeight > 0 && a.height > 0 ? a.height / scroller.offsetHeight : 1;
  const top = (b.top - a.top) / k + scroller.scrollTop;
  const h = el.offsetHeight;
  if (top < scroller.scrollTop + 6) scroller.scrollTop = top - 6;
  else if (top + h > scroller.scrollTop + scroller.clientHeight - 6)
    scroller.scrollTop = top + h - scroller.clientHeight + 6;
}

/** Watches a block's own width; calls back whenever it crosses `max` (the phone sheet). Returns the disconnect. */
export function observeNarrow(
  el: HTMLElement,
  max: number,
  cb: (narrow: boolean) => void,
): () => void {
  cb(el.clientWidth > 0 && el.clientWidth <= max);
  if (typeof ResizeObserver === 'undefined') return () => {};
  let last = el.clientWidth <= max;
  const ro = new ResizeObserver(() => {
    const now = el.clientWidth > 0 && el.clientWidth <= max;
    if (now !== last) {
      last = now;
      cb(now);
    }
  });
  ro.observe(el);
  return () => ro.disconnect();
}

/** Flies a copy of `from` to `to` (a model's mark into its token). Resolves when it lands. */
export function flyMark(from: HTMLElement, to: HTMLElement, className: string, done?: () => void) {
  if (typeof document === 'undefined') return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const fly = document.createElement('div');
  fly.className = className;
  fly.setAttribute('aria-hidden', 'true');
  const clone = from.cloneNode(true) as HTMLElement;
  clone.style.width = `${a.width}px`;
  clone.style.height = `${a.height}px`;
  fly.append(clone);
  fly.style.left = `${a.left}px`;
  fly.style.top = `${a.top}px`;
  document.body.append(fly);
  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    fly.remove();
    done?.();
  };
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      fly.style.transformOrigin = '0 0';
      fly.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})`;
    }),
  );
  fly.addEventListener('transitionend', land, { once: true });
  setTimeout(land, 600);
}

/* ⌘ K: the Command menu nearest the middle of the screen takes it. */
interface CommandTarget {
  el: HTMLElement;
  go: () => void;
}
const targets = new Set<CommandTarget>();
let installed = false;

function onKeyK(e: KeyboardEvent) {
  if (!((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k'))
    return;
  const mid = innerHeight / 2;
  let best: CommandTarget | null = null;
  let bd = Infinity;
  targets.forEach((t) => {
    const r = t.el.getBoundingClientRect();
    const d = Math.abs((r.top + r.bottom) / 2 - mid);
    if (d < bd) {
      bd = d;
      best = t;
    }
  });
  if (best) {
    e.preventDefault();
    (best as CommandTarget).go();
  }
}

/** Registers a Command menu for the global ⌘ K. Returns the unregister. */
export function registerCommandTarget(el: HTMLElement, go: () => void): () => void {
  const t = { el, go };
  targets.add(t);
  if (!installed && typeof document !== 'undefined') {
    installed = true;
    document.addEventListener('keydown', onKeyK);
  }
  return () => {
    targets.delete(t);
    if (!targets.size && installed) {
      document.removeEventListener('keydown', onKeyK);
      installed = false;
    }
  };
}

/** `CSS.escape` where the browser has it, a minimal escape where it does not (tests). */
export const cssEscape = (s: string): string =>
  typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
    ? CSS.escape(s)
    : s.replace(/["\\]/g, '\\$&');

/** The nearest ancestor (or `el`) that scrolls vertically and has more to scroll. */
export function closestScroller(el: HTMLElement): HTMLElement | null {
  let n: HTMLElement | null = el;
  while (n) {
    const o = getComputedStyle(n).overflowY;
    if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n;
    n = n.parentElement;
  }
  return null;
}
