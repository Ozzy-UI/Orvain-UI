import { forwardRef, useId, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { VerticalTabItem, type VerticalTabItemProps } from '../VerticalTabItem';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/VerticalTabMenu/VerticalTabMenu.module.css';

/** Figma "🧩 Type" axis — Card (bordered, padded, rounded, shadowed) vs List (bare stack). */
export type VerticalTabMenuType = 'card' | 'list';

/** Semantics: `tabs` (APG vertical tabs — switch views) or `nav` (sidebar page
 *  navigation — a `<nav>` list of links with `aria-current="page"`). */
export type VerticalTabMenuAs = 'tabs' | 'nav';

/** An item described as an object — for a per-item icon, count, tooltip, link or
 *  a disabled item. */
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
  /** Greys the item out; arrow keys and Home/End skip it. */
  disabled?: boolean;
}

interface VerticalTabMenuBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Figma "🧩 Type" — `card` framed container or `list` bare stack. */
  type?: VerticalTabMenuType;
  /** `tabs` (default) — role=tablist with arrow-key roving, optionally linked to
   *  panels. `nav` — sidebar navigation: `<nav>` + list, Tab between items, no
   *  arrow keys, active item exposed as `aria-current="page"`. */
  as?: VerticalTabMenuAs;
  /** Prefix for the generated tab / panel / header ids (`${idPrefix}-tab-0`,
   *  `${idPrefix}-panel-0`, …) — for linking panels or labels rendered
   *  elsewhere. Defaults to a `useId()` value. */
  idPrefix?: string;
  /** Header label text (Figma "OR"). Rendered uppercase via CSS; it is also the
   *  menu's accessible name, so give it a real name. */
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

export const VerticalTabMenu = forwardRef<HTMLDivElement, VerticalTabMenuProps>(
  (
    {
      type = 'card',
      as = 'tabs',
      idPrefix,
      divider = true,
      label = 'Menu',
      items,
      value,
      defaultValue = 0,
      onValueChange,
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
    const generatedId = useId();
    const baseId = idPrefix ?? generatedId;
    const headerId = `${baseId}-label`;
    const tabId = (index: number) => `${baseId}-tab-${index}`;
    const panelId = (index: number) => `${baseId}-panel-${index}`;
    const entries = items.map(toEntry);
    const isNav = as === 'nav';
    const withPanels = !isNav && renderPanel != null;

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
          label={entry.label}
          title={entry.tooltip}
          {...(entry.count != null && { count: entry.count })}
          {...(entry.icon != null && {
            leadingIcon: (
              <IconBase icon={entry.icon} size={20} strokeWidth={1.5} className={styles.icon} {...iconProps} />
            ),
          })}
          disabled={entry.disabled}
          active={isActive}
          {...(isNav
            ? { nav: true, ...(entry.href != null && { href: entry.href }) }
            : {
                id: tabId(index),
                'aria-controls': withPanels ? panelId(index) : undefined,
                ...nav.getItemProps(index),
              })}
          onClick={() => select(index)} {...tabMenuVerticalItemProps}
          onKeyDown={onKeyDown}
        />
      );
    };

    const header = divider && (
      <div id={headerId} className={styles.header}>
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
              className={styles.tabs}
            >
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
