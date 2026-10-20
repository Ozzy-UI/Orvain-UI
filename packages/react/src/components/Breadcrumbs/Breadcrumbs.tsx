import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { BREAKPOINTS, moduleClass } from '@orvain/utils';
import { BreadcrumbItem } from '../BreadcrumbItem';
import { BreadcrumbSeparator, type BreadcrumbSeparatorType, type BreadcrumbSeparatorProps } from '../BreadcrumbSeparator';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** One entry of the current crumb's dropdown menu (a sibling page). */
export interface BreadcrumbMenuItem {
  label: string;
  href: string;
}

/** One breadcrumb segment. Rendered as a {@link BreadcrumbItem}. */
export interface BreadcrumbCrumb {
  /** Visible label. */
  label?: string;
  /** Render the leading glyph (default `true`). */
  icon?: boolean;
  /** Leading glyph name (defaults to the rounded "home-rounded" house). */
  iconName?: IconSource;
  /** Icon tooltip text / icon-only accessible name (defaults to `label`). */
  iconLabel?: string;
  /** Destination — renders the crumb as an `<a>` instead of a `<button>`. Breadcrumbs
   *  are navigation, so prefer an `href` on every crumb. The current (last) crumb
   *  without `href` renders as plain text carrying `aria-current="page"`. */
  href?: string;
  /** Sibling pages offered by the current (last) crumb's dropdown. When non-empty the
   *  crumb draws the trailing chevron and becomes a menu button (`aria-haspopup="menu"`).
   *  A bare `true` / empty list draws no chevron (it would promise a menu that does not
   *  exist). Honoured on the current (last) crumb only. */
  dropdown?: boolean | BreadcrumbMenuItem[];
  /** Explicit accessible name override. */
  'aria-label'?: string;
}

export interface BreadcrumbsProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The breadcrumb trail, root → current. The last crumb is the current page. */
  items: BreadcrumbCrumb[];
  /** Figma "➖ Divider" axis — which {@link BreadcrumbSeparator} glyph sits between crumbs. */
  separator?: BreadcrumbSeparatorType;
  /** Collapse the trail behind a `…` when it has more than this many crumbs (Figma "5+"). */
  maxItems?: number;
  /** Viewport width (px) below which the trail collapses automatically, as if
   *  `maxItems` were 3 (never more than `maxItems`). Default `768` (breakpoint.tablet.min); `0` disables. */
  collapseBelow?: number;
  /** How many leading crumbs to keep visible when collapsed. */
  itemsBeforeCollapse?: number;
  /** How many trailing crumbs to keep visible when collapsed. */
  itemsAfterCollapse?: number;
  /** Accessible name for the `…` button (expands the hidden crumbs inline). */
  expandLabel?: string;
  /** Overrides forwarded to every `<BreadcrumbSeparator>` rendered by this component (2 instances).
   *  @example <Breadcrumbs pageSeparatorProps={{ type: 'chevron' }} /> */
  pageSeparatorProps?: Partial<BreadcrumbSeparatorProps>;
}

type Slot =
  | { kind: 'crumb'; crumb: BreadcrumbCrumb; index: number }
  | { kind: 'ellipsis' };

/** `maxItems` applied below `collapseBelow`. */
const NARROW_MAX_ITEMS = 3;

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      items,
      separator = 'chevron',
      maxItems,
      collapseBelow = BREAKPOINTS.tablet.min,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 1,
      expandLabel = 'Show all breadcrumbs',
      'aria-label': ariaLabel = 'Breadcrumb',
      className,
      pageSeparatorProps,
      ...rest
    },
    ref,
  ) => {
    const [expanded, setExpanded] = useState(false);
    const listRef = useRef<HTMLOListElement>(null);
    // Set by the `…` button so focus lands on the first revealed crumb once the full
    // trail has rendered (the button itself unmounts, which would drop focus to <body>).
    const focusRevealed = useRef(false);
    const lastIndex = items.length - 1;

    useEffect(() => {
      if (!expanded || !focusRevealed.current) return;
      focusRevealed.current = false;
      const rows = Array.from(listRef.current?.children ?? []).slice(itemsBeforeCollapse);
      for (const row of rows) {
        const target = row.querySelector<HTMLElement>('a[href], button');
        if (target) {
          target.focus();
          break;
        }
      }
    }, [expanded, itemsBeforeCollapse]);

    const expand = () => {
      focusRevealed.current = true;
      setExpanded(true);
    };
    // Small screens: collapse automatically (as if maxItems were 3) below `collapseBelow`.
    const [narrow, setNarrow] = useState(false);
    useEffect(() => {
      if (!collapseBelow || typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia(`(max-width: ${collapseBelow - 0.02}px)`);
      const update = () => setNarrow(mq.matches);
      update();
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }, [collapseBelow]);

    // Website phones: Home (icon only) … current page.
    const before = narrow ? Math.min(itemsBeforeCollapse, 1) : itemsBeforeCollapse;
    const after = narrow ? 1 : itemsAfterCollapse;
    const effectiveMax = narrow
      ? Math.min(maxItems ?? NARROW_MAX_ITEMS, NARROW_MAX_ITEMS)
      : maxItems;
    const collapsed =
      effectiveMax != null &&
      items.length > effectiveMax &&
      // Only collapse when the `…` would actually hide at least one crumb.
      items.length > before + after &&
      !expanded;

    // Collapsed: keep N leading + ellipsis + M trailing crumbs (WAI-ARIA pattern).
    // The ellipsis is always rendered as the `moreHorizontal` glyph, regardless of
    // the chosen divider — matching the Figma "5+" frames.
    const slots: Slot[] = collapsed
      ? [
          ...items
            .slice(0, before)
            .map((crumb, i) => ({ kind: 'crumb', crumb, index: i }) as Slot),
          { kind: 'ellipsis' },
          ...items
            .slice(items.length - after)
            .map(
              (crumb, i) =>
                ({
                  kind: 'crumb',
                  crumb,
                  index: items.length - after + i,
                }) as Slot,
            ),
        ]
      : items.map(
          (crumb, i) => ({ kind: 'crumb', crumb, index: i }) as Slot,
        );

    // Current-crumb dropdown menu (menu-button pattern). Only the last crumb carries one.
    const currentCrumb = items[lastIndex];
    const menuItems = Array.isArray(currentCrumb?.dropdown) ? currentCrumb.dropdown : [];
    const [menuOpen, setMenuOpen] = useState(false);
    const menuId = useId();
    const triggerRef = useRef<HTMLButtonElement | HTMLAnchorElement | HTMLSpanElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const { present: menuPresent } = usePresence(menuOpen, menuRef);
    // 4px under the current crumb, start-aligned.
    useFloating({ open: menuPresent, anchor: () => menuRef.current?.parentElement ?? null, floating: menuRef, offset: 4 });
    const focusTrigger = useRef(false);
    const nav = useListNavigation({
      count: menuItems.length,
      getLabel: (i) => menuItems[i]?.label ?? '',
    });

    const closeMenu = (returnFocus: boolean) => {
      focusTrigger.current = returnFocus;
      setMenuOpen(false);
    };

    useEffect(() => {
      // Opening lands on the first item; its onFocus makes it the active one.
      if (menuOpen) {
        menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
        return;
      }
      if (focusTrigger.current) {
        focusTrigger.current = false;
        triggerRef.current?.focus();
      }
    }, [menuOpen]);

    useDismiss({
      open: menuOpen,
      ignore: [menuRef, triggerRef],
      onDismiss: (reason) => closeMenu(reason === 'escape'),
    });

    // On each item (not the menu): focus always sits on an item (roving tabindex).
    const onMenuKeyDown = (e: ReactKeyboardEvent<HTMLAnchorElement>) => {
      if (nav.onKeyDown(e)) return;
      if (e.key === 'Tab') closeMenu(false);
    };

    const renderCrumb = (crumb: BreadcrumbCrumb, isCurrent: boolean) => {
      const iconLabel = crumb.iconLabel ?? crumb.label;
      const hasMenu = isCurrent && menuItems.length > 0;
      // Build conditionally — `exactOptionalPropertyTypes` rejects explicit `undefined`.
      const shared = {
        active: isCurrent,
        // Website: every crumb is padded with the hover pill.
        fill: true,
        // Only the current page may carry the dropdown chevron, and only when a menu
        // sits behind it; trail links never do.
        rightChevron: hasMenu,
        // Phones: a leading crumb with an icon shows the icon only (website);
        // its label stays the accessible name via iconLabel.
        ...(crumb.label !== undefined && { label: narrow && crumb === items[0] && crumb.iconName !== undefined ? '' : crumb.label }),
        ...(crumb.icon !== undefined && { icon: crumb.icon }),
        ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
        ...(iconLabel !== undefined && { iconLabel }),
        ...(crumb['aria-label'] !== undefined && { 'aria-label': crumb['aria-label'] }),
      };
      if (hasMenu) {
        return (
          <>
            <BreadcrumbItem
              ref={triggerRef}
              {...shared}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? menuId : undefined}
              onClick={() => (menuOpen ? closeMenu(false) : setMenuOpen(true))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setMenuOpen(true);
                }
              }}
            />
            {menuPresent && (
              <div
                ref={menuRef}
                id={menuId}
                role="menu"
                aria-label={`${crumb.label ?? 'Current page'} menu`}
                className={clsx(floatingClass, styles.menu)}
              >
                {menuItems.map((m, i) => (
                  <a
                    key={m.href + m.label}
                    role="menuitem"
                    href={m.href}
                    {...nav.getItemProps(i)}
                    className={styles.menuItem}
                    onKeyDown={onMenuKeyDown}
                    onClick={() => closeMenu(true)}
                  >
                    {m.label}
                  </a>
                ))}
              </div>
            )}
          </>
        );
      }
      if (crumb.href != null) {
        return <BreadcrumbItem as="a" href={crumb.href} {...shared} />;
      }
      // The current page is not navigation: plain text with aria-current, not a Tab stop.
      if (isCurrent) return <BreadcrumbItem as="span" {...shared} />;
      return <BreadcrumbItem {...shared} />;
    };

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={clsx(styles.root, moduleClass(styles, separator), className)}
        {...rest}
      >
        <ol ref={listRef} className={styles.list}>
          {slots.map((slot, i) => {
            const isLastSlot = i === slots.length - 1;
            return (
              <li
                key={slot.kind === 'crumb' ? `c${slot.index}` : 'ellipsis'}
                className={styles.item}
              >
                {slot.kind === 'ellipsis' ? (
                  <button
                    type="button"
                    className={styles.ellipsis}
                    aria-label={expandLabel}
                    onClick={expand}
                  >
                    {/* No aria-expanded: the button removes itself once the trail expands. */}
                    <BreadcrumbSeparator
                      type="moreHorizontal"
                      {...pageSeparatorProps}
                      className={clsx(styles.ellipsisGlyph, pageSeparatorProps?.className)}
                    />
                  </button>
                ) : (
                  renderCrumb(slot.crumb, slot.index === lastIndex)
                )}
                {!isLastSlot && <BreadcrumbSeparator type={separator} {...pageSeparatorProps} />}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumbs.displayName = 'Breadcrumbs';
