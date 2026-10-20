import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { HorizontalTabItem, type HorizontalTabItemProps } from '../HorizontalTabItem';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/HorizontalTabMenu/HorizontalTabMenu.module.css';

/** A tab described as an object — for icons, counts or a disabled tab. */
export interface HorizontalTabMenuItem {
  /** Visible label (also the tab's `title`, so an ellipsized label stays readable). */
  label: string;
  /** Figma "left icon" / "swap left" — leading glyph. */
  icon?: IconSource;
  /** Figma "number" — count rendered in the red badge. */
  count?: number;
  /** Greys the tab out; arrow keys and Home/End skip it. */
  disabled?: boolean;
}

/** How keyboard focus relates to selection (WAI-ARIA tabs).
 *  - `automatic` — arrow keys move focus AND select (light panels). Default.
 *  - `manual`    — arrow keys only move focus; Enter/Space selects (panels that load data). */
export type HorizontalTabMenuActivation = 'automatic' | 'manual';

export interface HorizontalTabMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The tabs, left-to-right (Figma "✌️ Quantity" = `items.length`). A string
   *  is a label-only tab; an object adds an icon, a count or `disabled`. */
  items: (string | HorizontalTabMenuItem)[];
  /** Controlled active index. Omit for uncontrolled (see `defaultValue`). */
  value?: number;
  /** Uncontrolled initial active index. */
  defaultValue?: number;
  /** Fires with the newly-selected item index. */
  onValueChange?: (index: number) => void;
  /** Keyboard activation model — see `HorizontalTabMenuActivation`. */
  activation?: HorizontalTabMenuActivation;
  /** Figma "button" — render the trailing compact overflow ("more") button. */
  button?: boolean;
  /** Accessible name for the compact overflow button. */
  moreLabel?: string;
  /** Fires when the compact overflow button is activated. */
  onMoreClick?: () => void;
  /** Set when the "more" button opens a menu: adds `aria-haspopup="menu"` and
   *  reflects the menu's open state as `aria-expanded`. */
  moreExpanded?: boolean;
  /** Renders the tab panel (`role="tabpanel"`) for the given tab. When set, each
   *  tab is linked to its panel via `aria-controls` / `aria-labelledby`. */
  renderPanel?: (index: number) => ReactNode;
  /** Overrides forwarded to each tab's leading `<Icon>`.
   *  @example <HorizontalTabMenu iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<HorizontalTabItem>`.
   *  @example <HorizontalTabMenu tabMenuItemProps={{ state: 'default', label: 'Label' }} /> */
  tabMenuItemProps?: Partial<HorizontalTabItemProps>;
}

const toItem = (item: string | HorizontalTabMenuItem): HorizontalTabMenuItem =>
  typeof item === 'string' ? { label: item } : item;

export const HorizontalTabMenu = forwardRef<HTMLDivElement, HorizontalTabMenuProps>(
  (
    {
      items,
      value,
      defaultValue = 0,
      onValueChange,
      activation = 'automatic',
      button = false,
      moreLabel = 'More',
      onMoreClick,
      moreExpanded,
      renderPanel,
      className,
      iconProps,
      tabMenuItemProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...rest
    },
    ref,
  ) => {
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const baseId = useId();
    const tabs = items.map(toItem);
    const tabId = (index: number) => `${baseId}-tab-${index}`;
    const panelId = (index: number) => `${baseId}-panel-${index}`;

    const [active, setActive] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
      name: 'HorizontalTabMenu value',
    });
    useTabIndicatorSlide(itemRefs, active);
    // Keyboard-focused tab while focus is inside the list (manual activation
    // lets it differ from the selected tab); drives the roving tabindex.
    const [focused, setFocused] = useState<number | null>(null);
    // Set while an arrow / Home / End key is being handled, so automatic
    // activation selects what the key moved to (and focus alone doesn't).
    const movingByKey = useRef(false);

    // Edge fade: flag which side(s) of the list have tabs scrolled out of view.
    const listRef = useRef<HTMLDivElement>(null);
    const [overflow, setOverflow] = useState({ start: false, end: false });
    const measureOverflow = () => {
      const el = listRef.current;
      if (!el) return;
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setOverflow((o) => (o.start === start && o.end === end ? o : { start, end }));
    };
    useEffect(() => {
      const el = listRef.current;
      if (!el) return;
      measureOverflow();
      el.addEventListener('scroll', measureOverflow, { passive: true });
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureOverflow) : null;
      ro?.observe(el);
      Array.from(el.children).forEach((c) => ro?.observe(c));
      return () => {
        el.removeEventListener('scroll', measureOverflow);
        ro?.disconnect();
      };
    }, [items.length]);

    // Chromium's focus scroll does nothing when the target is partly visible, so
    // scroll the tab fully into the (scrollable) list ourselves.
    const reveal = (index: number) => {
      const el = itemRefs.current[index];
      if (!el) return;
      const reduce =
        typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    };

    const select = (index: number) => {
      setActive(index);
      reveal(index);
    };

    // Keep the selected tab visible when the selection changes from outside.
    const mounted = useRef(false);
    useEffect(() => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      reveal(active);
    }, [active]);

    // Horizontal tablist keyboard model (WAI-ARIA): Left/Right rove and wrap,
    // Home/End jump to the ends; disabled tabs are skipped. Automatic activation
    // selects the focused tab; manual activation leaves selection to
    // Enter/Space (the tab's native click).
    const tabNav = useListNavigation({
      count: tabs.length,
      isDisabled: (i) => !!tabs[i]?.disabled,
      orientation: 'horizontal',
      activeIndex: focused ?? active,
      onActiveIndexChange: (index) => {
        setFocused(index);
        if (!movingByKey.current) return;
        if (activation === 'automatic') select(index);
        else reveal(index);
      },
    });
    // On each tab (not the tablist): focus always sits on a tab (roving tabindex).
    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      tabMenuItemProps?.onKeyDown?.(event);
      if ((event.target as HTMLElement).getAttribute('role') !== 'tab') return;
      movingByKey.current = true;
      tabNav.onKeyDown(event);
      movingByKey.current = false;
    };

    // "More" menu — lists every tab so overflowed ones are reachable by mouse.
    const [menuOpen, setMenuOpen] = useState(false);
    const moreRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const { present: menuPresent } = usePresence(!!button && menuOpen && moreExpanded == null, menuRef);
    // 4px under the strip, 12px in from its right edge (under the "more" button).
    useFloating({
      open: menuPresent,
      anchor: () => menuRef.current?.parentElement ?? null,
      floating: menuRef,
      offset: 4,
      align: 'end',
      crossOffset: -12,
      rtl: false,
    });

    const menuNav = useListNavigation({ count: tabs.length, getLabel: (i) => tabs[i]?.label ?? '' });

    const closeMenu = (restoreFocus: boolean) => {
      setMenuOpen(false);
      if (restoreFocus) moreRef.current?.focus();
    };

    // On open, focus the checked item (its onFocus makes it the active one).
    useEffect(() => {
      if (!menuOpen) return;
      const list = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
      (list.find((el) => el.getAttribute('aria-checked') === 'true') ?? list[0])?.focus();
    }, [menuOpen]);

    useDismiss({
      open: menuOpen,
      ignore: [menuRef, moreRef],
      onDismiss: (reason) => closeMenu(reason === 'escape'),
    });

    // On each menu item, for the same reason.
    const onMenuKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (menuNav.onKeyDown(event)) return;
      if (event.key === 'Tab') closeMenu(false);
    };

    const pickFromMenu = (index: number) => {
      if (tabs[index]?.disabled) return;
      setMenuOpen(false);
      select(index);
      const el = itemRefs.current[index];
      el?.focus();
      el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    const onListBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null);
    };

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.strip}>
          <div
            role="tablist"
            aria-orientation="horizontal"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            ref={listRef}
            data-overflow-start={overflow.start || undefined}
            data-overflow-end={overflow.end || undefined}
            className={styles.list}
            onBlur={onListBlur}
          >
            {tabs.map((tab, index) => {
              const { ref: registerTab, ...roving } = tabNav.getItemProps(index);
              return (
                <HorizontalTabItem
                  key={index}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                    registerTab?.(el);
                  }}
                  id={tabId(index)}
                  aria-controls={renderPanel ? panelId(index) : undefined}
                  label={tab.label}
                  title={tab.label}
                  {...(tab.count != null && { count: tab.count })}
                  leftIcon={tab.icon != null}
                  leadingIcon={
                    tab.icon != null ? (
                      <IconBase icon={tab.icon} size={20} strokeWidth={1.5} className={styles.leadingIcon} {...iconProps} />
                    ) : undefined
                  }
                  rightIcon={false}
                  disabled={tab.disabled}
                  active={index === active}
                  {...roving}
                  onClick={() => select(index)} {...tabMenuItemProps}
                  onKeyDown={onKeyDown}
                />
              );
            })}
          </div>
          {button && (
            <button
              type="button"
              aria-label={moreLabel}
              ref={moreRef}
              aria-haspopup="menu"
              aria-expanded={moreExpanded ?? menuOpen}
              className={styles.more}
              onClick={() => {
                onMoreClick?.();
                if (moreExpanded == null) setMenuOpen((o) => !o);
              }}
            >
              {/* Figma "arrow-down-s-line" — filled 20px glyph. */}
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10 10.879L13.7125 7.1665L14.773 8.227L10 13L5.227 8.227L6.2875 7.1665L10 10.879Z" />
              </svg>
            </button>
          )}
          {menuPresent && (
            <div
              ref={menuRef}
              role="menu"
              aria-label={ariaLabel ?? moreLabel}
              className={clsx(floatingClass, styles.menu)}
            >
              {tabs.map((tab, index) => (
                <button
                  key={index}
                  type="button"
                  role="menuitemradio"
                  aria-checked={index === active}
                  aria-disabled={tab.disabled || undefined}
                  {...menuNav.getItemProps(index)}
                  onKeyDown={onMenuKeyDown}
                  onClick={() => pickFromMenu(index)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {renderPanel &&
          tabs.map((_, index) => (
            <div
              key={index}
              role="tabpanel"
              id={panelId(index)}
              aria-labelledby={tabId(index)}
              hidden={index !== active}
              tabIndex={0}
              className={styles.panel}
            >
              {index === active ? renderPanel(index) : null}
            </div>
          ))}
      </div>
    );
  },
);

HorizontalTabMenu.displayName = 'HorizontalTabMenu';
