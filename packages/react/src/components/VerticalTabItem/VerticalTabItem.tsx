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
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/VerticalTabItem/VerticalTabItem.module.css';

/** Figma "🧩 Type" axis — Fill (rounded card) vs Outline (left accent rail, square). */
export type VerticalTabItemVariant = 'fill' | 'outline';

/** Figma "🎨 Appearance" axis — drives active/hover surface + raised ring colour. */
export type VerticalTabItemAppearance = 'grey' | 'light' | 'brand';

/** Figma "↔️ Alignment" axis — Left (fixed width, label grows) vs Centered (hug, centred). */
export type VerticalTabItemAlignment = 'left' | 'centered';

/** Figma "🖱️ State" axis. `hover` also fires via real `:hover` on a non-active item;
 *  `default` is the resting state. (Active is the separate `active` prop.) */
export type VerticalTabItemState = 'default' | 'hover';

export interface VerticalTabItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Label text (Figma "edit text"). Overridden by `children` when provided. */
  label?: string;
  children?: ReactNode;
  /** Figma "🧩 Type" — `fill` rounded card or `outline` left-rail box. */
  variant?: VerticalTabItemVariant;
  /** Figma "🎨 Appearance" — grey / light / brand. */
  appearance?: VerticalTabItemAppearance;
  /** Figma "↔️ Alignment" — `left` (fills width, label grows) or `centered` (hug). */
  alignment?: VerticalTabItemAlignment;
  /** Figma "✨ Fancy Style" — adds the skeuomorphic drop shadow to hover + active. */
  fancy?: boolean;
  /** Figma "💊 Pill" — fully-rounded (999px) corners. */
  pill?: boolean;
  /** Figma "🟢 Active" — the currently selected item. Reflected as `aria-selected`. */
  active?: boolean;
  /** Figma "🖱️ State" — force a transient visual state (stories / design parity). */
  state?: VerticalTabItemState;
  /** Figma "left icon" — render the leading glyph (default true). */
  leftIcon?: boolean;
  /** Figma "right icon" — render the trailing arrow in its white circle (default false). */
  rightIcon?: boolean;
  /** Figma "swap left" — leading glyph override (defaults to the dashboard icon). */
  leadingIcon?: ReactNode;
  /** Figma "swap right" — trailing glyph override (defaults to the flat arrow). */
  trailingIcon?: ReactNode;
  /** Figma "number" — count rendered in the red badge. Shown when provided. */
  count?: number;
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
      variant = 'fill',
      appearance = 'grey',
      alignment = 'left',
      fancy = false,
      pill = false,
      active = false,
      state = 'default',
      leftIcon = true,
      rightIcon = false,
      leadingIcon,
      trailingIcon,
      count,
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
      moduleClass(styles, variant),
      styles[appearance],
      alignment === 'centered' && styles.centered,
      fancy && styles.fancy,
      pill && styles.pill,
      active && styles.active,
      state === 'hover' && styles.stateHover,
      className,
    );
    // Tabs expose the selection as aria-selected; navigation items as aria-current.
    const semantics =
      nav || href != null
        ? { 'aria-current': active ? ('page' as const) : undefined }
        : { role: 'tab', 'aria-selected': active };
    const content = (
      <>
        {active && variant !== 'outline' && (
          <span className={styles.surface} data-tab-indicator="" aria-hidden="true" />
        )}
        {leftIcon &&
          (leadingIcon ?? (
            <IconBase icon={iconDashboard} size={20} strokeWidth={1.5} className={styles.leadingIcon} {...iconProps} />
          ))}
        <span className={styles.label}>{children ?? label}</span>
        {count != null && <span className={styles.badge}>{count}</span>}
        {rightIcon && (
          <span className={styles.arrow} aria-hidden="true">
            {trailingIcon ?? <IconBase icon={iconArrowRightSm} size={14} strokeWidth={16 / 14} {...iconProps} />}
          </span>
        )}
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
        className={classes}
        {...rest}
      >
        {content}
      </button>
    );
  },
);

VerticalTabItem.displayName = 'VerticalTabItem';
