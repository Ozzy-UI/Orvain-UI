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
import { iconArrowDownRounded, iconArrowRightSm, iconDashboard } from '@orvain/icons';
import { Badge } from '../Badge';
import { RollText } from '../RollText';
import { rollingCountClass } from '../../internal/rollingCount';
import styles from '@orvain/styles/components/HorizontalTabItem/HorizontalTabItem.module.css';

/** Figma "🔳 Weight" axis — drives the active indicator only. */
export type HorizontalTabItemWeight = 'default' | 'thick';

/** Visual-state override for design parity. `hover` also fires via real
 *  `:hover` on a non-active tab; `active` is the real `active` prop. */
export type HorizontalTabItemState = 'default' | 'hover';

/**
 * Look of the tab. `line` (default) is Figma's: a brand underline 14px below the row, in a
 * ruled strip. `underline` is the quiet text tab (34px, ink text, a 2px ink line directly under
 * the active tab, a wash on hover). `pill` is a 32px tab whose active tab sits on a soft pill
 * that slides between tabs. In both, a count is a muted figure, not the red badge.
 */
export type HorizontalTabItemLook = 'line' | 'underline' | 'pill';

/**
 * How the count of an `underline` or `pill` tab is drawn: `plain` a muted figure (default),
 * `pill` a small grey pill, `brand` the same pill in the brand fill. The `line` look always
 * draws Figma's red badge.
 */
export type HorizontalTabItemCountLook = 'plain' | 'pill' | 'brand';

export interface HorizontalTabItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Label text (Figma "edit text"). Overridden by `children` when provided. */
  label?: string;
  children?: ReactNode;
  /** Figma "🖱️ State = Active" — the currently selected tab. Reflected as `aria-selected`. */
  active?: boolean;
  /** Figma "🔳 Weight" — thin underline (`default`) vs thick top-rounded bar (`thick`). */
  weight?: HorizontalTabItemWeight;
  /** Figma "left icon" — render the leading glyph. */
  leftIcon?: boolean;
  /** Figma "right icon" — render the trailing chevron. */
  rightIcon?: boolean;
  /** Figma "swap left" — leading glyph override (defaults to the dashboard icon). */
  leadingIcon?: ReactNode;
  /** Figma "swap right" — trailing glyph override (defaults to the flat chevron). */
  trailingIcon?: ReactNode;
  /** Figma "number" — count rendered in the red badge. Shown when provided. */
  count?: number;
  /** Look of the tab, see {@link HorizontalTabItemLook}. Default `line`. */
  look?: HorizontalTabItemLook;
  /** How the count is drawn in the `underline` and `pill` looks, see {@link HorizontalTabItemCountLook}. Default `plain`. */
  countLook?: HorizontalTabItemCountLook;
  /**
   * A 5px dot after the label, for a tab that holds something (a section with text). `true`
   * shows it, `false` keeps its place empty so the tab does not change width when it appears,
   * omitted draws no dot. Decoration: name the state in the label or the panel.
   */
  dot?: boolean;
  /** The count rolls: its digits slide to the new figure. Needs `count`. */
  rollCount?: boolean;
  /** Force a transient visual state (stories / design parity). */
  state?: HorizontalTabItemState;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <HorizontalTabItem iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Renders the item as a link (`<a href>`) for page navigation — implies
   *  `nav`. A disabled link drops its `href` and is exposed as `aria-disabled`. */
  href?: string;
  /** Navigation semantics (page-nav use): no `role="tab"` / `aria-selected`;
   *  `active` is exposed as `aria-current="page"` instead. Implied by `href`. */
  nav?: boolean;
  /**
   * Menu trigger (a navbar link that opens a panel): no `role="tab"`, the trailing mark is a
   * small chevron that turns over while `open`, and `open` is exposed as `aria-expanded`.
   * For the `underline` and `pill` looks; pass `leftIcon={false}` for a text link.
   */
  menu?: boolean;
  /** With `menu`: the panel it opens is showing. Holds the hover ink and turns the chevron. */
  open?: boolean;
}

export const HorizontalTabItem = forwardRef<HTMLButtonElement, HorizontalTabItemProps>(
  (
    {
      label,
      children,
      active = false,
      weight = 'default',
      leftIcon = true,
      rightIcon = true,
      leadingIcon,
      trailingIcon,
      count,
      look = 'line',
      countLook = 'plain',
      dot,
      rollCount = false,
      state = 'default',
      className,
      type = 'button',
      iconProps,
      href,
      nav = false,
      menu = false,
      open,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const classes = clsx(
      styles.root,
      active && styles.active,
      look === 'underline' && styles.appearanceUnderline,
      look === 'pill' && styles.appearancePill,
      state === 'hover' && styles.stateHover,
      menu && styles.menuTrigger,
      className,
    );
    // Tabs expose the selection as aria-selected; navigation items as aria-current.
    const semantics = menu
      ? { 'aria-expanded': open ?? false }
      : nav || href != null
        ? { 'aria-current': active ? ('page' as const) : undefined }
        : { role: 'tab' as const, 'aria-selected': active };
    const content = (
      <>
        {leftIcon &&
          (leadingIcon ?? (
            <IconBase icon={iconDashboard} size={20} strokeWidth={1.5} className={styles.leadingIcon} {...iconProps} />
          ))}
        <span className={styles.text}>
          <span className={styles.label}>{children ?? label}</span>
          {count != null &&
            (look === 'line' ? (
              <Badge className={styles.countBadge} intent="error" appearance="fill" type="numberOnly" pill count={count} rollCount={rollCount} />
            ) : (
              <span className={clsx(styles.badge, countLook === 'pill' && styles.countPill, countLook === 'brand' && styles.countBrand)}>{rollCount ? <RollText look="digits" value={count} className={rollingCountClass} /> : count}</span>
            ))}
        </span>
        {dot !== undefined && <span className={clsx(styles.dot, dot && styles.dotOn)} aria-hidden="true" />}
        {rightIcon && (
          <span className={styles.arrow} aria-hidden="true">
            {trailingIcon ??
              (menu ? (
                <IconBase icon={iconArrowDownRounded} size={14} strokeWidth={1.6} {...iconProps} />
              ) : (
                <IconBase icon={iconArrowRightSm} size={16} strokeWidth={1} {...iconProps} />
              ))}
          </span>
        )}
        {active && <span className={styles.indicator} data-tab-indicator="" aria-hidden="true" />}
      </>
    );

    if (href != null) {
      return (
        <a
          ref={ref as unknown as Ref<HTMLAnchorElement>}
          href={disabled ? undefined : href}
          aria-disabled={disabled || undefined}
          {...semantics}
          data-state={active ? 'active' : state}
          data-weight={weight}
          className={classes}
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        {...semantics}
        data-state={active ? 'active' : state}
        data-weight={weight}
        className={classes}
        {...rest}
      >
        {content}
      </button>
    );
  },
);

HorizontalTabItem.displayName = 'HorizontalTabItem';
