/**
 * Positioning for floating surfaces (menus, listboxes, popovers, tooltips):
 * one engine for every component, framework-free. The React hook and the Vue
 * composable (`internal/useFloating`) wrap it.
 *
 * The panel is promoted to the browser's top layer (`popover="manual"`), so no
 * `overflow: hidden`, transformed or lower-stacked ancestor can clip or cover
 * it, and it is placed with `position: fixed` viewport coordinates. It stays a
 * DOM child of its component, which keeps Tab order, inherited styles (theme,
 * `dir`, custom properties), event bubbling and light-dismiss containment
 * exactly as they were inline. Without the Popover API it falls back to
 * `position: fixed` on the `--orvain-z-index-*` scale.
 *
 * `computeFloatingLayout` is the pure geometry (placement, offset, flip,
 * shift, arrow, RTL); `placeFloating` measures the DOM and applies it;
 * `autoUpdate` re-places on scroll (any scroll parent), resize and size changes.
 */

export type FloatingSide = 'top' | 'right' | 'bottom' | 'left';
/** Logical alignment along the anchor edge: `start` is the left edge in LTR
 *  and the right edge in RTL on the top / bottom sides; the top edge on the
 *  left / right sides. */
export type FloatingAlign = 'start' | 'center' | 'end';

export interface FloatingRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FloatingLayoutOptions {
  /** Side of the anchor the panel opens on. Default `bottom`. */
  side?: FloatingSide | undefined;
  /** Edge of the anchor the panel lines up with. Default `start`. */
  align?: FloatingAlign | undefined;
  /** Gap between the anchor and the panel (px). Default 0. */
  offset?: number | undefined;
  /** Extra move along the anchor edge (px, towards the right / bottom). Default 0. */
  crossOffset?: number | undefined;
  /**
   * Try other sides when the panel doesn't fit on `side`. `true` (default)
   * tries the opposite side, and for left / right then below and above; an
   * array lists the fallbacks in order. When no side fits, the one with the
   * most room wins.
   */
  flip?: boolean | readonly FloatingSide[] | undefined;
  /** On the top / bottom sides, swap to the alignment that overflows least
   *  when the requested one runs past the viewport. Default false. */
  flipAlign?: boolean | undefined;
  /**
   * Shift the panel back inside the boundary: `true` (default) along the
   * anchor edge only, `'both'` also on the main axis (a panel taller than the
   * room left may then cover its anchor, as a context menu does), `false` never.
   */
  shift?: boolean | 'both' | undefined;
  /** Distance kept from the boundary edges (px). Default 8. */
  padding?: number | undefined;
  /** Right-to-left: swaps `start` / `end` on the top / bottom sides. */
  rtl?: boolean | undefined;
  /**
   * With `start` / `end` alignment, line this point of the panel (px in from
   * its aligned edge) up with the anchor's centre instead of aligning the
   * edges, e.g. the tip of a tooltip tail.
   */
  anchorPoint?: number | undefined;
  /** Keep the arrow centre at least this far from the panel's ends (px).
   *  When set, the layout reports where the arrow points at the anchor. */
  arrowInset?: number | undefined;
}

export interface FloatingLayout {
  /** Panel top-left, viewport coordinates. */
  x: number;
  y: number;
  /** Resolved side and alignment (after flip / flipAlign). */
  side: FloatingSide;
  align: FloatingAlign;
  /** The side differs from the requested one. */
  flipped: boolean;
  /** The shift moved the panel along the anchor edge. */
  shifted: boolean;
  /** Arrow centre from the panel's left (top / bottom) or top (left / right)
   *  edge, pointing at the anchor centre; null without `arrowInset`. */
  arrow: number | null;
}

const OPPOSITE: Record<FloatingSide, FloatingSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};
const FLIPPED_ALIGN: Record<FloatingAlign, FloatingAlign> = { start: 'end', center: 'center', end: 'start' };

const isVertical = (side: FloatingSide) => side === 'top' || side === 'bottom';

function sideOrder(side: FloatingSide, flip: FloatingLayoutOptions['flip']): FloatingSide[] {
  if (flip === false) return [side];
  if (Array.isArray(flip)) return [side, ...flip.filter((s) => s !== side)];
  return isVertical(side) ? [side, OPPOSITE[side]] : [side, OPPOSITE[side], 'bottom', 'top'];
}

/** Pure placement maths. All rects are viewport coordinates. */
export function computeFloatingLayout(
  anchor: FloatingRect,
  floating: { width: number; height: number },
  boundary: FloatingRect,
  options: FloatingLayoutOptions = {},
): FloatingLayout {
  const side0 = options.side ?? 'bottom';
  const align0 = options.align ?? 'start';
  const offset = options.offset ?? 0;
  const pad = options.padding ?? 8;
  const shift = options.shift ?? true;
  const bRight = boundary.left + boundary.width;
  const bBottom = boundary.top + boundary.height;

  const room = (side: FloatingSide) => {
    if (side === 'bottom') return bBottom - pad - (anchor.top + anchor.height + offset);
    if (side === 'top') return anchor.top - offset - (boundary.top + pad);
    if (side === 'right') return bRight - pad - (anchor.left + anchor.width + offset);
    return anchor.left - offset - (boundary.left + pad);
  };
  const need = (side: FloatingSide) => (isVertical(side) ? floating.height : floating.width);

  const order = sideOrder(side0, options.flip);
  const side =
    order.find((s) => room(s) >= need(s)) ?? order.reduce((a, b) => (room(b) > room(a) ? b : a));

  // A fallback to the other axis centres the panel on the anchor.
  let align: FloatingAlign = isVertical(side) === isVertical(side0) ? align0 : 'center';

  const vertical = isVertical(side);
  const aStart = vertical ? anchor.left : anchor.top;
  const aSize = vertical ? anchor.width : anchor.height;
  const pSize = vertical ? floating.width : floating.height;
  const lo = (vertical ? boundary.left : boundary.top) + pad;
  const hi = (vertical ? bRight : bBottom) - pad;
  const centre = aStart + aSize / 2;

  const crossFor = (a: FloatingAlign) => {
    // In RTL the start edge of a top / bottom panel is the anchor's right edge.
    const physical = vertical && options.rtl ? FLIPPED_ALIGN[a] : a;
    const point = options.anchorPoint;
    let pos: number;
    if (physical === 'center') pos = centre - pSize / 2;
    else if (physical === 'start') pos = point != null ? centre - point : aStart;
    else pos = point != null ? centre + point - pSize : aStart + aSize - pSize;
    return pos + (options.crossOffset ?? 0);
  };
  const overflow = (pos: number) => Math.max(0, lo - pos) + Math.max(0, pos + pSize - hi);

  if (options.flipAlign && vertical) {
    const candidates: FloatingAlign[] = [align, FLIPPED_ALIGN[align], 'center'];
    align = candidates.reduce((best, a) => (overflow(crossFor(a)) < overflow(crossFor(best)) ? a : best));
  }

  const natural = crossFor(align);
  // When it can't fit at all, the start edge wins.
  const cross = shift ? (pSize > hi - lo ? lo : Math.max(lo, Math.min(natural, hi - pSize))) : natural;

  const mSize = vertical ? floating.height : floating.width;
  let main: number;
  if (side === 'bottom') main = anchor.top + anchor.height + offset;
  else if (side === 'top') main = anchor.top - offset - mSize;
  else if (side === 'right') main = anchor.left + anchor.width + offset;
  else main = anchor.left - offset - mSize;
  if (shift === 'both') {
    const mLo = (vertical ? boundary.top : boundary.left) + pad;
    const mHi = (vertical ? bBottom : bRight) - pad;
    main = mSize > mHi - mLo ? mLo : Math.max(mLo, Math.min(main, mHi - mSize));
  }

  let arrow: number | null = null;
  if (options.arrowInset != null) {
    const inset = options.arrowInset;
    arrow = Math.max(inset, Math.min(centre - cross, pSize - inset));
  }

  return {
    x: Math.round(vertical ? cross : main),
    y: Math.round(vertical ? main : cross),
    side,
    align,
    flipped: side !== side0,
    shifted: Math.round(cross) !== Math.round(natural),
    arrow: arrow === null ? null : Math.round(arrow),
  };
}

/* ── DOM ──────────────────────────────────────────────────────────────── */

/** A point or box to anchor to that isn't an element (a context-menu click). */
export interface VirtualAnchor {
  getBoundingClientRect(): FloatingRect;
  /** Element whose direction and scroll parents apply. */
  contextElement?: Element | null;
}
export type FloatingAnchor = Element | VirtualAnchor;

/** A side, or one named by the reading direction: `inline-end` is the right
 *  side in LTR and the left side in RTL (a submenu next to its menu). */
export type FloatingLogicalSide = FloatingSide | 'inline-start' | 'inline-end';

export interface PlaceFloatingOptions extends Omit<FloatingLayoutOptions, 'side' | 'flip'> {
  side?: FloatingLogicalSide | undefined;
  flip?: boolean | readonly FloatingLogicalSide[] | undefined;
  /** What the panel must stay inside: the viewport (default), the part of
   *  it the anchor's clipping (scroll / overflow) ancestors leave visible, or
   *  an element (a block's own stage), still limited to the viewport. */
  boundary?: 'viewport' | 'clippingAncestors' | Element | undefined;
}

const physicalSide = (side: FloatingLogicalSide, rtl: boolean): FloatingSide => {
  if (side === 'inline-end') return rtl ? 'left' : 'right';
  if (side === 'inline-start') return rtl ? 'right' : 'left';
  return side;
};

const anchorElement = (anchor: FloatingAnchor): Element | null =>
  'nodeType' in anchor ? anchor : (anchor.contextElement ?? null);

/** Ancestors that clip their content (overflow other than visible). */
function getClippingAncestors(el: Element | null): Element[] {
  const out: Element[] = [];
  if (!el || typeof getComputedStyle === 'undefined') return out;
  for (let node = el.parentElement; node && node !== document.documentElement; node = node.parentElement) {
    const s = getComputedStyle(node);
    if (/(auto|scroll|hidden|clip)/.test(`${s.overflow}${s.overflowX}${s.overflowY}`)) out.push(node);
  }
  return out;
}

function viewportRect(): FloatingRect {
  const root = document.documentElement;
  return { left: 0, top: 0, width: root.clientWidth || window.innerWidth, height: root.clientHeight || window.innerHeight };
}

function boundaryRect(anchor: FloatingAnchor, kind: PlaceFloatingOptions['boundary']): FloatingRect {
  const view = viewportRect();
  if (kind == null || kind === 'viewport') return view;
  let l = view.left;
  let t = view.top;
  let r = view.left + view.width;
  let b = view.top + view.height;
  const nodes = kind === 'clippingAncestors' ? getClippingAncestors(anchorElement(anchor)) : [kind];
  for (const node of nodes) {
    const c = node.getBoundingClientRect();
    l = Math.max(l, c.left);
    t = Math.max(t, c.top);
    r = Math.min(r, c.right);
    b = Math.min(b, c.bottom);
  }
  return { left: l, top: t, width: Math.max(0, r - l), height: Math.max(0, b - t) };
}

/**
 * Measures the anchor and the panel and moves the panel: inline `left` / `top`,
 * `--ods-anchor-width` (the anchor's width, for panels as wide as their
 * trigger) and `data-side` for CSS that follows a flip (transform origins,
 * enter direction). The panel's sizes are its layout sizes (offsetWidth /
 * offsetHeight), so an entrance scale animation doesn't skew them.
 */
export function placeFloating(
  anchor: FloatingAnchor,
  floating: HTMLElement,
  options: PlaceFloatingOptions = {},
): FloatingLayout {
  const el = anchorElement(anchor);
  const rtl = options.rtl ?? (el ? getComputedStyle(el).direction === 'rtl' : false);
  const a = anchor.getBoundingClientRect();
  // Panels sized from their anchor (`inline-size: var(--ods-anchor-width)`)
  // get its width before they are measured.
  floating.style.setProperty('--ods-anchor-width', `${a.width}px`);
  const layout = computeFloatingLayout(
    { left: a.left, top: a.top, width: a.width, height: a.height },
    { width: floating.offsetWidth, height: floating.offsetHeight },
    boundaryRect(anchor, options.boundary),
    {
      ...options,
      rtl,
      side: physicalSide(options.side ?? 'bottom', rtl),
      flip:
        typeof options.flip === 'object'
          ? options.flip.map((s) => physicalSide(s, rtl))
          : options.flip,
    },
  );
  floating.style.left = `${layout.x}px`;
  floating.style.top = `${layout.y}px`;
  floating.dataset.side = layout.side;
  // A panel whose anchor has scrolled out of sight hides instead of sticking
  // to the edge of the viewport; it comes back when the anchor does.
  const view = viewportRect();
  // A caret anchor sits a few px left of its text, so touching the edge isn't "gone".
  const slop = 8;
  const gone = a.top + a.height < view.top - slop || a.top > view.top + view.height + slop || a.left + a.width < view.left - slop || a.left > view.left + view.width + slop;
  if (gone) {
    floating.dataset.anchorHidden = '';
    floating.style.visibility = 'hidden';
  } else if (floating.dataset.anchorHidden != null) {
    delete floating.dataset.anchorHidden;
    floating.style.removeProperty('visibility');
  }
  return layout;
}

/** Window event that makes every open floating panel re-place itself. */
const FLOATING_UPDATE_EVENT = 'orvain:floating-update';

/**
 * Re-places every open floating panel now. For an anchor that moved without
 * a scroll, resize or size change (e.g. an OnboardingTour spotlight box that
 * follows its target), which `autoUpdate` cannot see on its own.
 */
export function requestFloatingUpdate(): void {
  window.dispatchEvent(new Event(FLOATING_UPDATE_EVENT));
}

/**
 * Calls `update` now and whenever the layout may have moved the anchor or
 * resized either element: any scroll (captured, so every scroll parent
 * counts), window resize, element resize, the web fonts loading and
 * `requestFloatingUpdate()`. Returns the cleanup.
 */
export function autoUpdate(anchor: FloatingAnchor, floating: HTMLElement, update: () => void): () => void {
  let live = true;
  const run = () => {
    if (live) update();
  };
  run();
  window.addEventListener('scroll', run, { capture: true, passive: true });
  window.addEventListener('resize', run);
  window.addEventListener(FLOATING_UPDATE_EVENT, run);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(run) : null;
  const el = anchorElement(anchor);
  if (el) ro?.observe(el);
  ro?.observe(floating);
  void document.fonts?.ready.then(run);
  return () => {
    live = false;
    ro?.disconnect();
    window.removeEventListener('scroll', run, { capture: true });
    window.removeEventListener('resize', run);
    window.removeEventListener(FLOATING_UPDATE_EVENT, run);
  };
}

/** True when the element is shown in the top layer. */
export function isInTopLayer(el: Element): boolean {
  try {
    return el.matches(':popover-open');
  } catch {
    return false;
  }
}

/**
 * Promotes the panel to the top layer (`popover="manual"`: no light dismiss of
 * its own; `useDismiss` handles that). Returns false where the Popover API is
 * missing; the panel then stays `position: fixed` on the z-index scale.
 */
export function showInTopLayer(el: HTMLElement): boolean {
  if (typeof el.showPopover !== 'function' || !el.isConnected) return false;
  if (el.getAttribute('popover') !== 'manual') el.setAttribute('popover', 'manual');
  if (!isInTopLayer(el)) el.showPopover();
  return true;
}

/** Takes the panel out of the top layer again (a panel that stays mounted while closed). */
export function hideFromTopLayer(el: HTMLElement): void {
  if (isInTopLayer(el) && typeof el.hidePopover === 'function') el.hidePopover();
  el.removeAttribute('popover');
}
