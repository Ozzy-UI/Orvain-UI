import {
  useEffect,
  useId,
  useRef,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Tooltip, type TooltipPlacement, type TooltipProps } from './Tooltip';
import {
  resolveTooltipPlacement,
  tooltipFloatingOptions,
  tooltipPlacementFor,
  tooltipTailOptions,
} from './tooltipPlacement';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import styles from '@orvain/styles/components/Tooltip/Tooltip.module.css';

export interface TooltipTriggerProps extends Omit<TooltipProps, 'open' | 'children' | 'content'> {
  /** The trigger. Its first element receives `aria-describedby` (tooltip) or
   *  `aria-expanded` / `aria-controls` (dismissible card = toggletip). */
  children: ReactNode;
  /** Bubble content: the 2XS/XS label, or the Large description fallback. */
  content?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Fired whenever the tooltip wants to open or close. */
  onOpenChange?: (open: boolean) => void;
  /** Hover delay before showing, in ms. Keyboard focus shows immediately. Defaults to 300. */
  openDelay?: number;
  /** Delay before hiding once the pointer leaves, in ms. Defaults to 100. */
  closeDelay?: number;
  /** Tail tip → trigger distance in px. Defaults to 4. */
  gap?: number;
  /** Minimum distance from the viewport edges in px. Defaults to 8. */
  collisionPadding?: number;
  /** Disable all behaviour (the bubble never shows). */
  disabled?: boolean;
  /** Class on the inline wrapper around the trigger. */
  wrapperClassName?: string;
  /** Show the bubble only while the trigger's text is cut off (an ellipsis or a line clamp on the
   *  trigger or on its first element). For a tip that repeats a text in full. Default off. */
  onlyWhenCut?: boolean;
  /** A selector inside the trigger for what the bubble hangs from (a bar inside a table cell).
   *  Default: the trigger itself. */
  anchor?: string;
  /** Escape hides the bubble and still reaches the dialog or popover around it, so one press closes
   *  both (a tip on a control inside a card). Default off: Escape only hides the bubble. */
  shareEscape?: boolean;
}

/** True when the element, or its first element, shows less text than it holds. */
function isCut(el: HTMLElement | null): boolean {
  const cut = (n: Element | null | undefined) => !!n && (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1);
  return cut(el) || cut(el?.firstElementChild);
}

function readPx(style: ReturnType<typeof getComputedStyle>, name: string): number {
  return parseFloat(style.getPropertyValue(name)) || 0;
}

/**
 * Wires a `Tooltip` to a trigger: hidden until needed, 300ms hover-in / 100ms
 * hover-out (hoverable, WCAG 1.4.13), immediate on keyboard focus, Escape hides
 * without moving focus, `role="tooltip"` + `aria-describedby`, 4px from the tail
 * tip, flip + shift inside the viewport (the tail follows the flipped placement).
 *
 * A `dismissible` card holds a button, so it becomes a toggletip: opens on click,
 * `role="dialog"`, focus moves to the Dismiss button, Escape / Dismiss close it and
 * return focus to the trigger.
 */
export function TooltipTrigger({
  children,
  content,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  openDelay = 300,
  closeDelay = 100,
  gap = 4,
  collisionPadding = 8,
  disabled = false,
  wrapperClassName,
  onlyWhenCut = false,
  anchor,
  shareEscape = false,
  placement: placementProp = 'top-left',
  side,
  align,
  size = '2xs',
  tail = true,
  dismissible = false,
  onDismiss,
  id: idProp,
  className,
  style,
  ...tooltipProps
}: TooltipTriggerProps) {
  // Preferred placement; the resolved (flipped) one is fed back to the bubble.
  const placement = resolveTooltipPlacement(placementProp, side, align);
  const autoId = useId();
  const id = idProp ?? `tt-${autoId.replace(/:/g, '')}`;
  const [openValue, setOpenValue] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: 'TooltipTrigger open',
  });
  const open = !disabled && openValue;
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  // Stays shown (and positioned) while the bubble fades out.
  const { present } = usePresence(open, tooltipRef);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const isToggletip = dismissible;

  const getTrigger = () => wrapperRef.current?.firstElementChild as HTMLElement | null;
  const getAnchor = () => (anchor ? getTrigger()?.querySelector<HTMLElement>(anchor) ?? getTrigger() : getTrigger());

  const setOpen = (next: boolean) => {
    clearTimeout(timer.current);
    if (next && onlyWhenCut && !isCut(getTrigger())) return;
    setOpenValue(next);
  };

  const schedule = (next: boolean, delay: number) => {
    clearTimeout(timer.current);
    // Already in the wanted state (e.g. pointer moved from the trigger onto the
    // bubble within the close delay): only cancel the pending change.
    if (next === open) return;
    if (delay <= 0) setOpen(next);
    else timer.current = setTimeout(() => setOpen(next), delay);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // ── ARIA wiring on the trigger element ──────────────────────────────
  useEffect(() => {
    const trigger = getTrigger();
    if (!trigger || trigger === tooltipRef.current) return;
    if (isToggletip) {
      trigger.setAttribute('aria-expanded', String(open));
      trigger.setAttribute('aria-controls', id);
      trigger.setAttribute('aria-haspopup', 'dialog');
      return;
    }
    const ids = (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (!ids.includes(id)) trigger.setAttribute('aria-describedby', [...ids, id].join(' '));
    return () => {
      const rest = (trigger.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter((v) => v && v !== id);
      if (rest.length) trigger.setAttribute('aria-describedby', rest.join(' '));
      else trigger.removeAttribute('aria-describedby');
    };
  });

  // ── Positioning (top layer, flip + shift) ───────────────────────────
  const layout = useFloating({
    open: present,
    anchor: getAnchor,
    floating: tooltipRef,
    ...tooltipFloatingOptions(placement, { gap, padding: collisionPadding }),
    measure: (root) => {
      const cs = getComputedStyle(root);
      return tooltipTailOptions({
        tail: tail && tooltipProps.appearance !== 'flat',
        tailWidth: readPx(cs, '--tt-tail-w'),
        tailHeight: readPx(cs, '--tt-tail-h'),
        tailOffset: readPx(cs, '--tt-tail-offset'),
        gap,
      });
    },
  });

  // ── Escape (both) + outside press (toggletip) ───────────────────────
  // (`shareEscape` leaves the stack of open surfaces alone: the bubble hides on its own listener below)
  useDismiss({
    open: open && !(shareEscape && !isToggletip),
    ignore: [wrapperRef],
    outsidePress: isToggletip,
    onDismiss: (reason) => {
      setOpen(false);
      if (reason === 'escape' && isToggletip) getTrigger()?.focus();
    },
  });

  // `shareEscape`: hide on Escape without taking the key from the surface around the trigger.
  useEffect(() => {
    if (!open || !shareEscape || isToggletip) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  // Toggletip: move focus into the card once, when it is first shown.
  const focusedRef = useRef(false);
  useEffect(() => {
    if (!open) {
      focusedRef.current = false;
      return;
    }
    if (isToggletip && layout && !focusedRef.current) {
      focusedRef.current = true;
      tooltipRef.current?.querySelector<HTMLElement>('button')?.focus();
    }
  }, [open, isToggletip, layout]);

  const inTooltip = (target: object | null) =>
    !!target && !!tooltipRef.current?.contains(target as Node);

  const hoverHandlers = isToggletip
    ? {}
    : {
        onMouseEnter: () => schedule(true, openDelay),
        onMouseLeave: () => schedule(false, closeDelay),
        onFocus: (e: ReactFocusEvent) => {
          let visible = true;
          try {
            visible = (e.target as HTMLElement).matches(':focus-visible');
          } catch {
            /* old engines: treat all focus as keyboard focus */
          }
          if (visible) schedule(true, 0);
        },
        onBlur: (e: ReactFocusEvent) => {
          if (!wrapperRef.current?.contains(e.relatedTarget as Node)) schedule(false, 0);
        },
      };

  const handleClick = (e: ReactMouseEvent) => {
    if (!isToggletip || inTooltip(e.target)) return;
    setOpen(!open);
  };

  const handleDismiss = () => {
    onDismiss?.();
    setOpen(false);
    getTrigger()?.focus();
  };

  // The wrapper only delegates: the trigger child is the focusable control and
  // its own click (Enter / Space included) bubbles here, focus / blur bubble too.
  // `role="presentation"` states that the wrapper itself is not a widget.
  return (
    <span
      ref={wrapperRef}
      role="presentation"
      className={clsx(styles.trigger, wrapperClassName)}
      onClick={handleClick}
      {...hoverHandlers}
    >
      {children}
      <Tooltip
        {...tooltipProps}
        ref={tooltipRef}
        id={id}
        size={size}
        open={present}
        placement={(layout ? tooltipPlacementFor(layout.side, layout.align) : placement) as TooltipPlacement}
        tail={tail}
        dismissible={dismissible}
        onDismiss={handleDismiss}
        className={clsx(floatingClass, styles.floating, className)}
        style={style}
      >
        {content}
      </Tooltip>
    </span>
  );
}

TooltipTrigger.displayName = 'TooltipTrigger';
