import { titleWhenCut } from '@orvain/utils';
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { Badge } from '../Badge';
import { iconDashboard } from '@orvain/icons';
import { TooltipTrigger } from '../Tooltip/TooltipTrigger';
import styles from '@orvain/styles/components/VerticalTabItem/VerticalTabItem.module.css';

/** Figma "🎨 Appearance" axis — drives active/hover surface.
 *  `inverse` (not in Figma) fills the active item with the inverse surface:
 *  black on light themes, white in dark mode (the filled page pill). `onDark`
 *  (code-only) sits on a dark band: clear items with a faint light edge and
 *  light labels, the active one a white pill. */
export type VerticalTabItemAppearance = 'grey' | 'light' | 'inverse' | 'onDark';

/** Item scale: `md` (Figma, default) or `lg` — a 40px item with a 16px label, for top page navigation. */
export type VerticalTabItemSize = 'md' | 'lg';

/** Row shape: `default` (the Figma item), `sidebar` (the row of an app sidebar: full width,
 *  40px, 14px semi-bold label in the primary colour, 18px glyph) or `sidebarSm` (the 36px
 *  project or team row: medium weight, one-line label). */
export type VerticalTabItemRow = 'default' | 'sidebar' | 'sidebarSm';

/** Who paints the hover and active fill: the item itself (`own`, default) or its container
 *  (`shared`: one highlight slides from row to row, the item stays clear). */
export type VerticalTabItemHighlight = 'own' | 'shared';

/** Label colour of a resting item: `secondary` (Figma, default) or `primary`. */
export type VerticalTabItemLabelTone = 'secondary' | 'primary';

/** Look of the `count`, always the soft Badge: `alert` (default) in the error intent;
 *  `muted` neutral, for plain totals in a sidebar. */
export type VerticalTabItemCountTone = 'alert' | 'muted';

/** Figma "↔️ Alignment" axis — Left (fixed width, label grows) vs Centered (hug, centred). */
export type VerticalTabItemAlignment = 'left' | 'centered';

export interface VerticalTabItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Label text (Figma "edit text"). Overridden by `children` when provided. */
  label?: string;
  children?: ReactNode;
  /** Figma "🎨 Appearance" — grey / light, plus inverse / onDark. */
  appearance?: VerticalTabItemAppearance;
  /** Figma "↔️ Alignment" — `left` (fills width, label grows) or `centered` (hug). */
  alignment?: VerticalTabItemAlignment;
  /** Figma "💊 Pill" — fully-rounded corners. Only for a hugging item (`alignment="centered"`):
   *  a full-width row keeps its default radius. */
  pill?: boolean;
  /** Figma "🟢 Active" — the currently selected item. Reflected as `aria-selected`. */
  active?: boolean;
  /** Figma "left icon" — render the leading glyph (default true). */
  leftIcon?: boolean;
  /** Figma "swap left" — leading glyph override (defaults to the dashboard icon). */
  leadingIcon?: ReactNode;
  /** Figma "number" — count rendered in a soft Badge. Shown when provided. */
  count?: number;
  /** Look of the `count`: `alert` error badge (default) or `muted` neutral badge. */
  countTone?: VerticalTabItemCountTone;
  /** `md` (default) or `lg` (40px, 16px label). */
  size?: VerticalTabItemSize;
  /** `default`, `sidebar` (40px sidebar row) or `sidebarSm` (36px project row). */
  row?: VerticalTabItemRow;
  /** `own` (default): the item paints its hover and active fill. `shared`: it paints none,
   *  the container draws one sliding highlight behind the rows. */
  highlight?: VerticalTabItemHighlight;
  /** Free slot at the end of the row, after the label: a count, a plain chevron.
   *  It folds away with the label when `collapsed`. */
  trailing?: ReactNode;
  /** Shown in place of `trailing` while the row is `collapsed` (a dot for a count). */
  trailingCollapsed?: ReactNode;
  /** The bar is folded to an icon rail: the label folds away (it stays the accessible
   *  name), `trailing` goes and the row is a square around the glyph. Unlike `iconOnly`
   *  it adds no tooltip of its own. */
  collapsed?: boolean;
  /** Label colour while the item rests: `secondary` (default) or `primary`. */
  labelTone?: VerticalTabItemLabelTone;
  /** Icon rail item: only the leading glyph shows. The label is visually hidden
   *  but stays the accessible name, and shows in a tooltip on hover and keyboard
   *  focus; a `count` becomes a dot (its number is still read). */
  iconOnly?: boolean;
  /** Code only: a thin line under the label row, as wide as the item, for how
   *  far along the item is (a chapter read, a step done). Pass a `ProgressBar`
   *  (`size="2"`). Off by default; not drawn on an `iconOnly` item. */
  progress?: ReactNode;
  /** Renders the item as a link (`<a href>`) for sidebar navigation — implies
   *  `nav`. The forwarded ref then receives the `<a>`. A disabled link drops its
   *  `href` and is exposed as `aria-disabled`. */
  href?: string;
  /** Navigation semantics (sidebar use): no `role="tab"` / `aria-selected`;
   *  `active` is exposed as `aria-current="page"` instead. Implied by `href`. */
  nav?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <VerticalTabItem iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

export const VerticalTabItem = forwardRef<HTMLButtonElement, VerticalTabItemProps>(
  (
    {
      label,
      children,
      appearance = 'grey',
      alignment = 'left',
      pill = false,
      active = false,
      leftIcon = true,
      leadingIcon,
      count,
      countTone = 'alert',
      size = 'md',
      row = 'default',
      highlight = 'own',
      trailing,
      trailingCollapsed,
      collapsed = false,
      labelTone = 'secondary',
      iconOnly = false,
      progress,
      href,
      nav = false,
      disabled,
      className,
      type = 'button',
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const classes = clsx(
      styles.root,
      styles[appearance],
      alignment === 'centered' && styles.centered,
      pill && styles.pill,
      iconOnly && styles.iconOnly,
      progress != null && !iconOnly && styles.hasProgress,
      active && styles.active,
      size === 'lg' && styles.sizeLg,
      row === 'sidebar' && styles.rowSidebar,
      row === 'sidebarSm' && styles.rowSidebarSm,
      highlight === 'shared' && styles.sharedHighlight,
      collapsed && styles.collapsed,
      labelTone === 'primary' && styles.labelPrimary,
      className,
    );
    // Tabs expose the selection as aria-selected; navigation items as aria-current.
    const semantics =
      nav || href != null
        ? { 'aria-current': active ? ('page' as const) : undefined }
        : { role: 'tab', 'aria-selected': active };
    const content = (
      <>
        {active && highlight !== 'shared' && (
          <span className={styles.surface} data-tab-indicator="" aria-hidden="true" />
        )}
        {leftIcon &&
          (leadingIcon ?? (
            <IconBase icon={iconDashboard} size={20} className={styles.leadingIcon} {...iconProps} />
          ))}
        <span
          className={styles.label}
          onPointerEnter={titleWhenCut}
        >
          {children ?? label}
        </span>
        {count != null &&
          (iconOnly ? (
            <span className={clsx(styles.badgeDot, countTone === 'muted' && styles.badgeDotMuted)}>
              <span className={styles.srOnly}>{count}</span>
            </span>
          ) : (
            <Badge
              className={styles.badge}
              intent={countTone === 'muted' ? 'neutral' : 'error'}
              appearance="soft"
              type="numberOnly"
              size="2xs"
              pill
              count={count}
            />
          ))}
        {trailing != null && !iconOnly && <span className={styles.trailing}>{trailing}</span>}
        {trailingCollapsed != null && !iconOnly && <span className={styles.trailingCollapsed}>{trailingCollapsed}</span>}
        {progress != null && !iconOnly && <span className={styles.progress}>{progress}</span>}
      </>
    );

    // Icon rail: the hidden label shows in a tooltip beside the item.
    const tooltip = (node: ReactNode) =>
      iconOnly ? (
        <TooltipTrigger content={children ?? label} side="right" wrapperClassName={styles.tooltipTrigger}>
          {node}
        </TooltipTrigger>
      ) : (
        node
      );

    if (href != null) {
      return tooltip(
        <a
          ref={ref as unknown as Ref<HTMLAnchorElement>}
          href={disabled ? undefined : href}
          aria-disabled={disabled || undefined}
          {...semantics}
          data-state={active ? 'active' : 'default'}
          className={classes}
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>,
      );
    }

    return tooltip(
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        {...semantics}
        data-state={active ? 'active' : 'default'}
        className={classes}
        {...rest}
      >
        {content}
      </button>,
    );
  },
);

VerticalTabItem.displayName = 'VerticalTabItem';
