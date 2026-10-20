import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/LinkButton/LinkButton.module.css';

export type LinkButtonIntent =
  | 'neutral'
  | 'inverseOnDark'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'placeholder';
/** Forced visual state — for docs / visual tests only, not product code. */
export type LinkButtonState = 'default' | 'hover' | 'focused' | 'pressed';

type CommonProps = {
  label?: string;
  children?: ReactNode;
  intent?: LinkButtonIntent;
  /** Figma "Default Underline?" — underline always on, plus a hover surface. */
  defaultUnderline?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  disabled?: boolean;
  state?: LinkButtonState;
  className?: string;
};

/** No `href` → renders `<button type="button">` (in-page action). */
export type LinkButtonAsButtonProps = CommonProps & {
  href?: undefined;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled'>;

/** With `href` → renders a real `<a href>` (navigation: middle-click, open in new tab, link role). */
export type LinkButtonAsLinkProps = CommonProps & {
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>;

export type LinkButtonProps = LinkButtonAsButtonProps | LinkButtonAsLinkProps;

const intentClass: Record<LinkButtonIntent, string | undefined> = {
  neutral: undefined,
  inverseOnDark: styles.intentInverseOnDark,
  brand: styles.intentBrand,
  success: styles.intentSuccess,
  warning: styles.intentWarning,
  error: styles.intentError,
  placeholder: styles.intentPlaceholder,
};

const stateClass: Record<Exclude<LinkButtonState, 'default'>, string> = {
  hover: styles.stateHover!,
  focused: styles.stateFocused!,
  pressed: styles.statePressed!,
};

/* Figma chevrons: 12-unit viewBox, 0.8 stroke (≈1.9px at 28px), round caps. */
const ArrowLeftIcon = (
  <svg width={28} height={28} viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M7 3.5L4.854 5.646a.5.5 0 000 .708L7 8.5"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ArrowRightIcon = (
  <svg width={28} height={28} viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M5 3.5L7.146 5.646a.5.5 0 010 .708L5 8.5"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LinkButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, LinkButtonProps>(
  (props, ref) => {
    const {
      label,
      children,
      intent = 'neutral',
      defaultUnderline = false,
      leftIcon = true,
      rightIcon = true,
      swapLeftIcon = null,
      swapRightIcon = null,
      disabled = false,
      state = 'default',
      className,
      'aria-label': ariaLabel,
      href,
      onClick,
      ...rest
    } = props as CommonProps & {
      'aria-label'?: string;
      href?: string;
      onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
      [key: string]: unknown;
    };

    const classes = clsx(
      styles.button,
      intentClass[intent],
      defaultUnderline && styles.underline,
      disabled && styles.disabled,
      state !== 'default' && stateClass[state],
      className,
    );

    const handleClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    };

    const showLeftIcon = leftIcon || swapLeftIcon != null;
    const showRightIcon = rightIcon || swapRightIcon != null;

    const content = (
      <>
        {showLeftIcon && (
          <span className={styles.iconSlot} aria-hidden="true">
            {swapLeftIcon ?? ArrowLeftIcon}
          </span>
        )}
        <span className={styles.label}>{children ?? label}</span>
        {showRightIcon && (
          <span className={styles.iconSlot} aria-hidden="true">
            {swapRightIcon ?? ArrowRightIcon}
          </span>
        )}
      </>
    );

    if (href !== undefined) {
      return (
        <a
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
          ref={ref as Ref<HTMLAnchorElement>}
          className={classes}
          // Disabled link: drop href (not followable) but keep the link role.
          href={disabled ? undefined : href}
          role={disabled ? 'link' : undefined}
          aria-disabled={disabled || undefined}
          aria-label={ariaLabel}
          tabIndex={disabled ? -1 : (rest.tabIndex as number | undefined)}
          onClick={handleClick}
        >
          {content}
        </a>
      );
    }

    const { type = 'button', ...buttonRest } = rest as {
      type?: 'button' | 'submit' | 'reset';
      [key: string]: unknown;
    };
    return (
      <button
        {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        className={classes}
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel}
        tabIndex={disabled ? -1 : (buttonRest.tabIndex as number | undefined)}
        onClick={handleClick}
      >
        {content}
      </button>
    );
  },
);

LinkButton.displayName = 'LinkButton';
