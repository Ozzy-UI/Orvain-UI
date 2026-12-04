import { titleWhenCut } from '@orvain/utils';
import { forwardRef, useId, useRef, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon';
import { navEntryItemProps } from '../../internal/navEntry';
import { VerticalTabItem, type VerticalTabItemProps } from '../VerticalTabItem';
import { useControllableState } from '../../internal/useControllableState';
import { enNavigationTabs } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useListNavigation } from '../../internal/useListNavigation';
import { GlideLayer, glideHostClass, useGlideHighlight } from '../../internal/useGlideHighlight';
import { NavTrack, type NavTrackIndicator } from '../../internal/NavTrack';
import styles from '@orvain/styles/components/VerticalTabMenu/VerticalTabMenu.module.css';

/** Figma "🧩 Type" axis — Card (bordered, padded, rounded, shadowed) vs List (bare stack). */
export type VerticalTabMenuType = 'card' | 'list';

/** Semantics: `tabs` (APG vertical tabs — switch views) or `nav` (sidebar page
 *  navigation — a `<nav>` list of links with `aria-current="page"`). */
export type VerticalTabMenuAs = 'tabs' | 'nav';

/** Look of the items: `default` (VerticalTabItem rows, 36px, 14/500, 20px glyph) or `dashboard`
 *  (a dashboard rail: full-width 40px link rows at 14/600 with an 18px glyph, radius 12, one grey
 *  pill that slides to the current row and a lighter wash that follows the pointer; always a
 *  `<nav>` of links with `aria-current="page"`, arrows, Home and End move between rows). */
export type VerticalTabMenuAppearance = 'default' | 'dashboard';

/** An item described as an object — for a per-item icon, count, tooltip, link or
 *  a disabled item. `SidebarNav` section `items` use the same shape. */
export interface VerticalTabMenuEntry {
  /** Visible label. */
  label: string;
  /** Figma "swap left" — leading glyph (defaults to the item's dashboard glyph). */
  icon?: IconSource;
  /** Figma "number" — count rendered in the red badge. */
  count?: number;
  /** Figma "tooltip" — full text shown on hover (native `title`), e.g. for a
   *  wrapped label. */
  tooltip?: string;
  /** Link target — `as="nav"` only; the item renders as `<a href>`. */
  href?: string;
  /** `appearance="dashboard"`: the heading of the group this row sits in; consecutive rows with
   *  the same group share one small uppercase heading. */
  group?: string;
  /** Greys the item out; arrow keys and Home/End skip it. */
  disabled?: boolean;
}

interface VerticalTabMenuBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Figma "🧩 Type" — `card` framed container or `list` bare stack. Not used by `dashboard`. */
  type?: VerticalTabMenuType;
  /** Look of the items, see `VerticalTabMenuAppearance`. Default `default`. */
  appearance?: VerticalTabMenuAppearance;
  /** `appearance="dashboard"`: content above the rows, inside the nav (who is signed in). */
  header?: ReactNode;
  /** `appearance="dashboard"`: content under the rows, inside the nav (the signed-in person, a goal). */
  footer?: ReactNode;
  /** `appearance="dashboard"`: shape of the current row's indicator, `fill` (default) or a
   *  `tick` at the left edge. */
  indicator?: NavTrackIndicator;
  /** `appearance="dashboard"`: focus ring colour, `neutral` ink (default) or `brand`. */
  focusRing?: 'brand' | 'neutral';
  /** `appearance="dashboard"`: every click on a row, before it becomes current. Call
   *  `event.preventDefault()` to stay on the page. */
  onLinkClick?: (index: number, event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** `appearance="dashboard"`: class names added to the rows' parts by part name (`trk`, `ind`,
   *  `gl`, `it`, `lb`, `cnt`, `grp`, `grpl`, ...), for a host that restyles them. */
  partClasses?: Readonly<Record<string, string>>;
  /** `tabs` (default) — role=tablist with arrow-key roving, optionally linked to
   *  panels. `nav` — sidebar navigation: `<nav>` + list, Tab between items, no
   *  arrow keys, active item exposed as `aria-current="page"`. */
  as?: VerticalTabMenuAs;
  /** Prefix for the generated tab / panel / header ids (`${idPrefix}-tab-0`,
   *  `${idPrefix}-panel-0`, …) — for linking panels or labels rendered
   *  elsewhere. Defaults to a `useId()` value. */
  idPrefix?: string;
  /** Header label text (Figma "OR"). Rendered uppercase via CSS; it is also the
   *  menu's accessible name, so give it a real name. Default `navigation.tabs.menu` ("Menu"). */
  label?: string;
  /** The items, top-to-bottom (Figma "✌️ Quantity" = `items.length`). A string
   *  is a label-only item; an object adds an icon, count, tooltip, link or
   *  `disabled`. */
  items: (string | VerticalTabMenuEntry)[];
  /** Controlled active index. Omit for uncontrolled (see `defaultValue`). */
  value?: number;
  /** Uncontrolled initial active index. */
  defaultValue?: number;
  /** Fires with the newly-selected item index. */
  onValueChange?: (index: number) => void;
  /** One highlight layer glides to the hovered or focused tab instead of each tab painting its own
   *  hover fill (the motion of the website's nav tiles); the selected tab keeps its own fill.
   *  `as="tabs"` only. Off by default; no animation under `prefers-reduced-motion`. */
  glide?: boolean;
  /** Who paints the selected tab: each tab its own fill (`own`, default), or one shared
   *  highlight that rests on the selected tab and slides to the hovered or focused one
   *  (`slide`; the tabs then use `highlight="shared"`). `as="tabs"` only; no animation
   *  under `prefers-reduced-motion`. */
  highlight?: 'own' | 'slide';
  /** Renders the tab panel (`role="tabpanel"`) for the given tab, beside the
   *  menu. When set, each tab is linked to its panel via `aria-controls` /
   *  `aria-labelledby`. Ignored when `as="nav"`. */
  renderPanel?: (index: number) => ReactNode;
  /** Overrides forwarded to each item's leading `<Icon>` (object items with `icon`).
   *  @example <VerticalTabMenu iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<VerticalTabItem>`.
   *  @example <VerticalTabMenu tabMenuVerticalItemProps={{ variant: 'fill', appearance: 'grey' }} /> */
  tabMenuVerticalItemProps?: Partial<VerticalTabItemProps>;
}

interface VerticalTabMenuNaming {
  /** Figma "divider" — render the overline label header. It names the
   *  tablist / nav; with `divider={false}`, pass `aria-label` or
   *  `aria-labelledby` (else `label` names it). */
  divider?: boolean;
}

export type VerticalTabMenuProps = VerticalTabMenuBaseProps & VerticalTabMenuNaming;

const toEntry = (item: string | VerticalTabMenuEntry): VerticalTabMenuEntry =>
  typeof item === 'string' ? { label: item } : item;

/**
 * Vertical tabs, or an in-page link list with `as="nav"`. For an app's sidebar
 * navigation use `SidebarNav`: it draws the same `VerticalTabItem` rows from
 * the same entry shape, with groups, counts and an icon rail.
 */
export const VerticalTabMenu = forwardRef<HTMLDivElement, VerticalTabMenuProps>(
  (
    {
      type = 'card',
      appearance = 'default',
      header: headerSlot,
      footer: footerSlot,
      indicator,
      focusRing = 'neutral',
      onLinkClick,
      partClasses,
      as = 'tabs',
      idPrefix,
      divider = true,
      label: labelProp,
      items,
      value,
      defaultValue = 0,
      onValueChange,
      glide = false,
      highlight = 'own',
      renderPanel,
      className,
      iconProps,
      tabMenuVerticalItemProps,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enNavigationTabs);
    const label = labelProp ?? t('navigation.tabs.menu');
    const generatedId = useId();
    const baseId = idPrefix ?? generatedId;
    const headerId = `${baseId}-label`;
    const tabId = (index: number) => `${baseId}-tab-${index}`;
    const panelId = (index: number) => `${baseId}-panel-${index}`;
    const entries = items.map(toEntry);
    const isNav = as === 'nav';
    const withPanels = !isNav && renderPanel != null;
    const tabsRef = useRef<HTMLDivElement>(null);
    const slideOn = highlight === 'slide' && !isNav;
    const glideOn = (glide || slideOn) && !isNav;
    const glideLayer = useGlideHighlight(
      tabsRef,
      glideOn,
      slideOn
        ? { items: '[role="tab"]', rest: '[aria-selected="true"]' }
        : { items: '[role="tab"]', skip: '[aria-selected="true"]' },
    );

    const [active, setActive] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
      name: 'VerticalTabMenu value',
    });

    const select = (index: number) => {
      if (entries[index]?.disabled) return;
      setActive(index);
    };

    // Vertical tablist keyboard model (WAI-ARIA): Up/Down roves + selects
    // (automatic activation), Home/End jump to the ends. Selection follows
    // focus; disabled tabs are skipped.
    const nav = useListNavigation({
      count: entries.length,
      isDisabled: (i) => !!entries[i]?.disabled,
      activeIndex: active,
      onActiveIndexChange: select,
    });
    // On each tab (not the tablist): focus always sits on a tab (roving tabindex).
    // The item's own `onKeyDown` (from `tabMenuVerticalItemProps`) runs first.
    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      tabMenuVerticalItemProps?.onKeyDown?.(event);
      if (isNav) return;
      if ((event.target as HTMLElement).getAttribute('role') !== 'tab') return;
      nav.onKeyDown(event);
    };

    // The header names the menu unless the caller names it explicitly.
    const nameProps = {
      'aria-label': ariaLabel ?? (!divider && ariaLabelledBy == null ? label : undefined),
      'aria-labelledby': ariaLabelledBy ?? (ariaLabel == null && divider ? headerId : undefined),
    };

    const renderItem = (entry: VerticalTabMenuEntry, index: number) => {
      const isActive = index === active;
      return (
        <VerticalTabItem
          key={index}
          className={styles.item}
          {...navEntryItemProps(entry, { iconClassName: styles.icon, iconProps, defaultGlyph: true, nav: isNav })}
          active={isActive}
          {...(slideOn && { highlight: 'shared' as const })}
          {...(!isNav && {
            id: tabId(index),
            'aria-controls': withPanels ? panelId(index) : undefined,
            ...nav.getItemProps(index),
          })}
          onClick={() => select(index)} {...tabMenuVerticalItemProps}
          onKeyDown={onKeyDown}
        />
      );
    };

    if (appearance === 'dashboard') {
      return (
        <NavTrack
          ref={ref as Ref<HTMLElement>}
          items={entries.map((e) => ({ label: e.label, icon: e.icon, count: e.count, href: e.href, disabled: e.disabled, group: e.group }))}
          value={active}
          onPick={select}
          onLinkClick={onLinkClick}
          look="dashboard"
          orientation="vertical"
          {...(indicator && { indicator })}
          focusRing={focusRing}
          partClasses={partClasses}
          start={headerSlot}
          end={footerSlot}
          aria-label={ariaLabel ?? (ariaLabelledBy == null ? label : undefined)}
          aria-labelledby={ariaLabelledBy}
          className={className}
          {...(rest as HTMLAttributes<HTMLElement>)}
        />
      );
    }

    const header = divider && (
      <div id={headerId} className={styles.header} onPointerEnter={titleWhenCut}>
        {label}
      </div>
    );
    const menuClass = clsx(styles.menu, styles[type]);

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        {isNav ? (
          <nav data-type={type} className={menuClass} {...nameProps}>
            {header}
            <ul role="list" className={styles.tabs}>
              {entries.map((entry, index) => (
                <li key={index}>{renderItem(entry, index)}</li>
              ))}
            </ul>
          </nav>
        ) : (
          <div data-type={type} className={menuClass}>
            {header}
            <div
              role="tablist"
              aria-orientation="vertical"
              {...nameProps}
              ref={tabsRef}
              className={clsx(styles.tabs, glideOn && glideHostClass)}
            >
              {glideOn && <GlideLayer layerRef={glideLayer} />}
              {entries.map(renderItem)}
            </div>
          </div>
        )}
        {withPanels &&
          entries.map((_, index) => (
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

VerticalTabMenu.displayName = 'VerticalTabMenu';
