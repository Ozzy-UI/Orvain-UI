import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { usePresence } from '../../../../internal/usePresence';
import { useDismiss } from '../../../../internal/useDismiss';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { focusQuietly } from '@orvain/utils';
import type { FloatingAlign, FloatingSide, OverlayCloseReason, OverlayOpenChangeDetails } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';

/** Side of the trigger the panel opens on. */
export type PopoverPlacement = FloatingSide;
/** Edge of the trigger the panel lines up with (and the tail sits at). */
export type PopoverAlign = FloatingAlign;

/** Panel surface: `default` (light) or `inverse` (a dark panel, e.g. a draft
 *  or follow-up popover; put inverse-on-dark controls inside). */
export type PopoverAppearance = 'default' | 'inverse';

/** Panel card: `default` (Figma Context Popover: 10% lift, 16x8 tail),
 *  `raised` (the blocks' card: inset highlight, 22% lift, 17px caret) or
 *  `bare` (no padding, hairline or fill: the content brings its own card). */
export type PopoverLook = 'default' | 'raised' | 'bare';

/** The tail is 8px tall and stays 24px clear of the panel's 16px corners. */
const TAIL_HEIGHT = 8;
const TAIL_INSET = 24;

export interface PopoverProps extends HTMLAttributes<HTMLDivElement> {
  /** Controlled open state. The trigger is yours: open it from its click. */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  /** Fires when the popover asks to close, with why: `'escape'`, `'outside'`
   *  (a press or focus moving outside) or `'close'` (its own close control). */
  onOpenChange?: (open: boolean, details: OverlayOpenChangeDetails) => void;
  /** The trigger element — the popover anchors to its bounding box. Its first
   *  focusable element gets `aria-haspopup="dialog"`, `aria-expanded` and
   *  `aria-controls` (unless it already sets them); a plain text field only
   *  gets `aria-controls`. */
  trigger: ReactNode;
  /** Side of the trigger the panel opens on. Figma names the tail instead:
   *  "Top *" = `bottom`, "Bottom *" = `top`, "Left *" = `right`, "Right *" = `left`. */
  placement?: PopoverPlacement;
  /** Edge of the trigger the panel lines up with — Figma Left / Center / Right
   *  (Top / Center / Bottom on the sides). Also moves the tail. Defaults to `start`. */
  align?: PopoverAlign;
  /** Distance from the trigger to the tail tip (or the panel, without a tail) in px. Defaults to 8. */
  offset?: number;
  /** Show the tail pointing at the trigger. */
  arrow?: boolean;
  /** Flip to the opposite side and shift along the edge to stay 8px inside
   *  the viewport. Defaults to true. */
  collision?: boolean;
  /** What the panel keeps inside: the viewport (default), or also the nearest
   *  size container around the trigger (a block's frame) once that is 480px or narrower. */
  boundary?: 'viewport' | 'container';
  /** Move focus into the panel when it is opened from the trigger (click,
   *  Enter, Space), so screen readers read its label first. Defaults to true. */
  focusOnOpen?: boolean;
  /** Where focus lands on open instead of the panel — a CSS selector
   *  resolved inside the panel (e.g. `'[data-autofocus]'`), for a popover
   *  with a single primary action. Falls back to the panel. */
  initialFocus?: string;
  /** Value written to the trigger's `aria-haspopup` — `menu` when the panel
   *  holds a `role="menu"` list. Defaults to `dialog`.
   *
   *  With `menu` / `listbox` the panel is only the positioned surface: it gets
   *  no role (the `role="menu"` / `"listbox"` element inside is the popup, per
   *  the WAI-ARIA APG menu-button pattern) and the trigger's `aria-controls`
   *  points at that element. With `dialog` the panel is a non-modal
   *  `role="dialog"`; name it with `aria-label` / `aria-labelledby`. */
  haspopup?: 'dialog' | 'menu' | 'listbox';
  /** Panel role. Defaults to `dialog` when `haspopup` is `dialog`, otherwise none. */
  role?: string;
  /** `inverse` draws a dark panel (and tail) with light text; controls inside
   *  get a white focus ring with a dark gap. Default `default`. */
  appearance?: PopoverAppearance;
  /** `raised` draws the blocks' card: an inset top highlight, a deeper
   *  0 12 32 -12 22% lift and a 17px caret (radius 3) instead of the 16x8 tail.
   *  `bare` strips the card (padding, hairline, fill) for content that draws
   *  its own. Default `default`. */
  look?: PopoverLook;
  /** Where the tail (or caret) points, in px from the panel's start edge
   *  (from its top on the left / right sides), instead of the alignment's
   *  default. A shift to stay inside the viewport still re-aims it. */
  tailOffset?: number;
  /** Panel width in px (a string is used as is). Content-driven by default. */
  width?: number | string;
  /** Slide to the new place instead of jumping when the trigger moves or the
   *  panel re-places (the handoff motion between anchors). */
  glide?: boolean;
  /** Render the panel in the flow, absolutely placed next to the trigger,
   *  instead of in the top layer: for mock frames and pinned demos that clip
   *  or scroll it with their content. No flip or shift. */
  inline?: boolean;
  /** Popover content. */
  children: ReactNode;
}

interface PopoverContextValue {
  /** Close the popover; `returnFocus` (default true) moves focus back to the trigger. */
  close: (returnFocus?: boolean, reason?: OverlayCloseReason) => void;
  /** Id of the panel element. */
  panelId: string;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

/** Access the enclosing Popover from its content (e.g. a close button). */
export const usePopover = () => useContext(PopoverContext);

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const OWNED_ATTRS = ['aria-haspopup', 'aria-expanded', 'aria-controls'] as const;
// A plain text field (role textbox, e.g. PasswordPopover's password input)
// supports neither aria-haspopup nor aria-expanded, so it only gets aria-controls.
const TEXT_FIELD =
  'textarea:not([role]), input:not([role]):not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="image"], [type="file"], [type="range"], [type="color"])';
const ownableAttrs = (el: HTMLElement): readonly string[] =>
  el.matches(TEXT_FIELD) ? ['aria-controls'] : OWNED_ATTRS;

/** The nearest size container around an element, if any. */
function containerOf(el: Element | null): Element | undefined {
  for (let a = el?.parentElement; a; a = a.parentElement) if (getComputedStyle(a).containerType !== 'normal') return a;
  return undefined;
}
/** The container as the boundary only once it is phone-narrow, so a wide layout places exactly as with the viewport. */
function narrowContainer(el: Element | null): { boundary?: Element } {
  const c = containerOf(el);
  return c && c.getBoundingClientRect().width <= 480 ? { boundary: c } : {};
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(
  (
    {
      open: openProp,
      defaultOpen,
      onOpenChange,
      trigger,
      placement = 'bottom',
      align = 'start',
      offset = 8,
      arrow = true,
      collision = true,
      boundary = 'viewport',
      focusOnOpen = true,
      initialFocus,
      haspopup = 'dialog',
      role,
      appearance = 'default',
      look = 'default',
      tailOffset,
      width,
      glide = false,
      inline = false,
      className,
      style,
      id,
      children,
      ...rest
    },
    ref,
  ) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerWrapRef = useRef<HTMLSpanElement>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const autoId = useId();
    const panelId = id ?? `ods-popover-${autoId.replace(/:/g, '')}`;
    const [open, requestClose] = useOverlayOpen({ open: openProp, defaultOpen, onOpenChange, name: 'Popover' });
    // Stays rendered, in its last position, while it fades out.
    const { present } = usePresence(open, panelRef);

    const setPanelRef = useCallback(
      (node: HTMLDivElement | null) => {
        panelRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const getTrigger = () => triggerWrapRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? null;
    const panelRole = role ?? (haspopup === 'dialog' ? 'dialog' : undefined);

    // Only Escape and the close button return focus to the trigger; a click
    // outside or Tab-ing away lets focus go where the user sent it.
    const close = useCallback((returnFocus = true, reason: OverlayCloseReason = 'close') => {
      requestClose(reason);
      if (returnFocus) triggerWrapRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }, [requestClose]);

    // Non-modal: a press outside, Escape or Tab-ing out of trigger + panel closes it.
    useDismiss({
      open,
      ignore: [wrapperRef],
      focusOut: true,
      onDismiss: (reason) => {
        if (reason === 'escape') close(!!wrapperRef.current?.contains(document.activeElement), 'escape');
        else close(false, 'outside');
      },
    });

    // Trigger ARIA — written on the DOM node so any trigger (native button,
    // FlatButton, …) is wired without having to forward props. Attributes the
    // consumer already sets (e.g. aria-haspopup="menu") are left alone.
    const owned = useRef<{ el: HTMLElement; attrs: Set<string> } | null>(null);
    useIsomorphicLayoutEffect(() => {
      const el = getTrigger();
      if (!el) return;
      if (owned.current?.el !== el) {
        owned.current = { el, attrs: new Set(ownableAttrs(el).filter((a) => !el.hasAttribute(a))) };
      }
      const { attrs } = owned.current;
      if (attrs.has('aria-haspopup')) el.setAttribute('aria-haspopup', haspopup);
      if (attrs.has('aria-expanded')) el.setAttribute('aria-expanded', String(open));
      // aria-controls must reference an element that exists: only while open.
      if (attrs.has('aria-controls')) {
        const controls = open ? popupId(panelRef.current, panelId, panelRole, haspopup) : null;
        if (controls) el.setAttribute('aria-controls', controls);
        else el.removeAttribute('aria-controls');
      }
    });

    // Focus moves into the panel when it was opened from the trigger; the
    // panel is named by its content, so its label is read first.
    useIsomorphicLayoutEffect(() => {
      if (!open || !focusOnOpen) return;
      const panel = panelRef.current;
      const active = document.activeElement;
      if (!panel || panel.contains(active)) return;
      if (!triggerWrapRef.current?.contains(active)) return;
      const target = (initialFocus && panel.querySelector<HTMLElement>(initialFocus)) || panel;
      focusQuietly(target, { preventScroll: true });
    }, [open, focusOnOpen, initialFocus]);

    // Placed in the top layer next to the trigger; flips and shifts to stay
    // 8px inside the viewport unless `collision` is off.
    const layout = useFloating({
      open: present && !inline,
      anchor: wrapperRef,
      floating: panelRef,
      side: placement,
      align,
      offset: offset + (arrow ? TAIL_HEIGHT : 0),
      flip: collision,
      shift: collision,
      arrowInset: TAIL_INSET,
      // Figma names the alignment Left / Center / Right and the tail is placed
      // physically, so it doesn't mirror in RTL.
      rtl: false,
      // read on each update, so the container is the one around the trigger now
      ...(boundary === 'container' ? { measure: () => narrowContainer(wrapperRef.current) } : null),
    });

    const resolved = (!inline && layout?.side) || placement;
    const resolvedAlign = (!inline && layout?.align) || align;
    const raised = look === 'raised';
    // Once shifted, the tail is re-aimed at the trigger centre.
    const tailX = !inline && layout?.shifted && layout.arrow != null ? layout.arrow : tailOffset;
    const panelStyle = {
      ...(tailX != null ? { '--ods-popover-tail-x': `${tailX}px` } : null),
      ...(width != null ? { width: typeof width === 'number' ? `${width}px` : width } : null),
      ...(inline ? { '--ods-popover-offset': `${offset + (arrow ? TAIL_HEIGHT : 0)}px` } : null),
      ...style,
    } as CSSProperties;

    return (
      <PopoverContext.Provider value={{ close, panelId }}>
        <div ref={wrapperRef} className={styles.wrapper}>
          <span ref={triggerWrapRef} className={styles.triggerWrap}>{trigger}</span>
          {present ? (
            <div
              ref={setPanelRef}
              id={panelId}
              role={panelRole}
              tabIndex={panelRole === 'dialog' ? -1 : undefined}
              data-placement={resolved}
              data-align={resolvedAlign}
              data-appearance={appearance === 'inverse' ? appearance : undefined}
              data-side={raised ? resolved : undefined}
              data-caret={raised && !arrow ? 'off' : undefined}
              data-glide={glide ? '' : undefined}
              className={clsx(
                !inline && floatingClass,
                styles.popover,
                styles[`placement-${resolved}`],
                arrow && !raised && styles.withArrow,
                raised && styles.raised,
                look === 'bare' && styles.bare,
                inline && styles.inline,
                appearance === 'inverse' && styles.inverse,
                className,
              )}
              style={panelStyle}
              {...rest}
            >
              {raised ? <span className={styles.caret} aria-hidden="true" /> : null}
              {children}
            </div>
          ) : null}
        </div>
      </PopoverContext.Provider>
    );
  },
);
Popover.displayName = 'Popover';

/** Id of the element that is the popup: the panel itself when it has a role
 *  (dialog), otherwise the `role="menu"` / `"listbox"` element inside it (given
 *  an id derived from the panel's when it has none). */
function popupId(
  panel: HTMLElement | null,
  panelId: string,
  panelRole: string | undefined,
  haspopup: string,
): string {
  if (panelRole || !panel) return panelId;
  const popup = panel.querySelector<HTMLElement>(`[role="${haspopup}"]`);
  if (!popup) return panelId;
  if (!popup.id) popup.id = `${panelId}-${haspopup}`;
  return popup.id;
}
