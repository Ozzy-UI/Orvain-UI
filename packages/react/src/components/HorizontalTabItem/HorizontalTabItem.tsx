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
import { iconArrowRightSm, iconDashboard } from '@orvain/icons';
import styles from '@orvain/styles/components/HorizontalTabItem/HorizontalTabItem.module.css';

/** Figma "🔳 Weight" axis — drives the active indicator only. */
export type HorizontalTabItemWeight = 'default' | 'thick';

/** Visual-state override for design parity. `hover` also fires via real
 *  `:hover` on a non-active tab; `active` is the real `active` prop. */
export type HorizontalTabItemState = 'default' | 'hover';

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
      state = 'default',
      className,
      type = 'button',
      iconProps,
      href,
      nav = false,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const classes = clsx(
      styles.root,
      active && styles.active,
      state === 'hover' && styles.stateHover,
      className,
    );
    // Tabs expose the selection as aria-selected; navigation items as aria-current.
    const semantics =
      nav || href != null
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
          {count != null && <span className={styles.badge}>{count}</span>}
        </span>
        {rightIcon && (
          <span className={styles.arrow} aria-hidden="true">
            {trailingIcon ?? <IconBase icon={iconArrowRightSm} size={16} strokeWidth={1} {...iconProps} />}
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
