import { useEffect, useId, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from 'react';
import { clsx } from 'clsx';
import { FlatTertiaryButton } from '../FlatTertiaryButton';
import { IconBase } from '../Icon/IconBase';
import { iconKbdChevronDown } from '@orvain/icons';
import {
  MegaMenuPanel,
  type MegaMenuPanelColumn,
  type MegaMenuPanelContent,
  type MegaMenuCtaLinkItem,
  type MegaMenuFooterBarAction,
  type MegaMenuFooterBarProps,
  type MegaMenuLinkItem,
  type MegaMenuPanelTone,
} from '../MegaMenuPanel';
import { useDismiss } from '../../internal/useDismiss';
import { floatingClass, useFloating } from '../../internal/useFloating';
import styles from '@orvain/styles/components/Navbar/Navbar.module.css';


/* The panel content is a `MegaMenuPanel`; these names describe it from the Navbar side. */
export type NavbarMegaLink = MegaMenuLinkItem;
export type NavbarMegaTone = MegaMenuPanelTone;
export type NavbarMegaColumn = MegaMenuPanelColumn;
export type NavbarMegaFooter = MegaMenuFooterBarProps;
export type NavbarMegaFooterLink = MegaMenuCtaLinkItem;
export type NavbarMegaFooterAction = MegaMenuFooterBarAction;

/** Mega-menu panel for a Navbar item: a `MegaMenuPanel` card 12px under the bar. */
export interface NavbarMegaMenu extends MegaMenuPanelContent {
  /** Panel width (px or any CSS length). Defaults to the content width. */
  width?: number | string;
  /** Gap between the bar and the panel in px (default 12). */
  offset?: number;
  /** Panel x from the bar's left edge (px or CSS length) instead of centring
   *  (v1 Resources: 216). Kept at least 24px inside both bar edges. */
  left?: number | string;
  /** Accessible name of the panel region; defaults to the item label. */
  'aria-label'?: string;
}

export interface NavbarMegaProps {
  label: string;
  mega: NavbarMegaMenu;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Another panel is open: hovering this trigger switches without the open delay. */
  instant?: boolean;
  className?: string;
}

/* Hover intent (navbar.motion.openDelay / closeDelay / exitDuration). */
const OPEN_DELAY = 120;
const CLOSE_DELAY = 300;
const CLOSE_ANIMATION = 160;

const cssLength = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);

/** Panel geometry: width, offset under the bar, optional x anchor. */
type PanelGeometry = { [K in 'width' | 'offset' | 'left']?: NavbarMegaMenu[K] | undefined };

function floatingStyle(mega: PanelGeometry): CSSProperties | undefined {
  const style: Record<string, string> = {};
  if (mega.width !== undefined) {
    style.width = cssLength(mega.width);
    style['--mega-w'] = cssLength(mega.width);
  }
  if (mega.offset !== undefined) style['--mega-offset'] = `${mega.offset}px`;
  if (mega.left !== undefined) style['--mega-left'] = cssLength(mega.left);
  return Object.keys(style).length ? (style as CSSProperties) : undefined;
}

/**
 * Mega-menu item: WAI-ARIA APG disclosure navigation (not a menu). The trigger
 * is a button with `aria-expanded` / `aria-controls`; Tab walks through the
 * panel's links in DOM order. Escape closes and returns focus to the trigger;
 * focus or a click leaving the item closes it. Pointer hover opens it (Figma
 * State=Hover) and leaving closes it after a short delay; a click while
 * hover-opened keeps it open.
 */
export function NavbarMega({ label, mega, open, onOpenChange, instant = false, className }: NavbarMegaProps) {
  const uid = useId();
  const triggerId = `${uid}-trigger`;
  const panelId = `${uid}-panel`;
  const rootRef = useRef<HTMLLIElement | null>(null);
  const hoverOpened = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /* Keep the panel mounted for its exit animation. */
  const [leaving, setLeaving] = useState(false);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current && !open) {
      setLeaving(true);
      const t = setTimeout(() => setLeaving(false), CLOSE_ANIMATION);
      wasOpen.current = open;
      return () => clearTimeout(t);
    }
    wasOpen.current = open;
    setLeaving(false);
    return undefined;
  }, [open]);


  const clearTimer = () => {
    clearTimeout(closeTimer.current);
    clearTimeout(openTimer.current);
  };
  const setOpen = (next: boolean, viaHover = false) => {
    clearTimer();
    hoverOpened.current = next && viaHover;
    onOpenChange(next);
  };

  useEffect(() => clearTimer, []);

  const focusTrigger = () => document.getElementById(triggerId)?.focus();

  // A hover-opened panel closes on Escape too; focus returns to the trigger
  // only when it was inside the item.
  useDismiss({
    open,
    ignore: [rootRef],
    onDismiss: (reason) => {
      const refocus = reason === 'escape' && !!rootRef.current?.contains(document.activeElement);
      setOpen(false);
      if (refocus) focusTrigger();
    },
  });

  const onBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (open && !rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
  };
  const onPointerEnter = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    clearTimer();
    if (open) return;
    if (instant) setOpen(true, true);
    else openTimer.current = setTimeout(() => setOpen(true, true), OPEN_DELAY);
  };
  const onPointerLeave = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(openTimer.current);
    if (!open || !hoverOpened.current) return;
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };
  const onTriggerClick = () => {
    if (open && hoverOpened.current) {
      hoverOpened.current = false; // pin it: the click confirms the hover-open
      return;
    }
    setOpen(!open);
  };

  const { width, offset, left, 'aria-label': ariaLabel, ...content } = mega;

  // The panel hangs --mega-offset under the bar, centred on it or `left` from
  // its left edge (kept the gutter away from both edges), in the top layer.
  const megaRef = useRef<HTMLDivElement | null>(null);
  const barRef = () => rootRef.current?.closest('nav') ?? null;
  useFloating({
    open: open || leaving,
    anchor: barRef,
    floating: megaRef,
    align: left === undefined ? 'center' : 'start',
    flip: false,
    rtl: false,
    measure: (panel) => {
      const cs = getComputedStyle(panel);
      const px = (name: string) => parseFloat(cs.getPropertyValue(name)) || 0;
      const offsetPx = px('--mega-offset');
      const bar = barRef();
      if (left === undefined || !bar) return { offset: offsetPx };
      const raw = cs.getPropertyValue('--mega-left').trim();
      const barWidth = bar.getBoundingClientRect().width;
      const at = raw.endsWith('%') ? (parseFloat(raw) / 100) * barWidth : parseFloat(raw) || 0;
      const gutter = px('--mega-gutter');
      return {
        offset: offsetPx,
        crossOffset: Math.max(gutter, Math.min(at, barWidth - panel.offsetWidth - gutter)),
      };
    },
  });

  return (
    <li
      ref={rootRef}
      className={className}
      onBlur={onBlur}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <FlatTertiaryButton
        id={triggerId}
        size="sm"
        label={label}
        leftIcon={false}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onTriggerClick}
        swapRightIcon={
          /* Figma Icons/arrow-down; CSS turns it over while the panel is open. */
          <IconBase icon={iconKbdChevronDown} size={16} strokeWidth={1} className={styles.chevron} />
        }
        className={styles.itemBtn}
      />
      <MegaMenuPanel
        {...content}
        ref={megaRef}
        id={panelId}
        role="region"
        aria-label={ariaLabel ?? label}
        hidden={!open && !leaving}
        className={clsx(floatingClass, styles.mega, leaving && styles.megaLeaving, left !== undefined && styles.megaAnchored)}
        style={floatingStyle({ width, offset, left })}
        onSelect={() => setOpen(false)}
      />
    </li>
  );
}
