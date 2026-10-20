import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/SkeuomorphicButton/SkeuomorphicButton.module.css';

export type SkeuomorphicButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type SkeuomorphicButtonIntent =
  | 'neutral'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'inverseOnDark';
export type SkeuomorphicButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/**
 * Pins the Figma button scale (Button/Scale-Primary+Secondary) instead of
 * following the viewport: 2xs 24 · xs 32 · sm 40 · md 48 · lg 60 · xl 72.
 * Without it the button follows the Figma breakpoints: mobile (<768px) xs 32,
 * tablet (≥768px) sm 40, desktop (≥1024px) md 48. The 24/60/72px scales are
 * only reachable through this prop.
 */
export type SkeuomorphicButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type CommonProps = {
  label?: string;
  children?: ReactNode;
  variant?: SkeuomorphicButtonVariant;
  intent?: SkeuomorphicButtonIntent;
  pill?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  onlyIcon?: boolean;
  disabled?: boolean;
  state?: SkeuomorphicButtonState;
  /**
   * Fixed Figma scale. Omit (default) to keep the viewport-driven scale
   * (32px mobile · 40px tablet · 48px desktop). E.g. `md` = 48px, the
   * Profile Stats card button; `lg` / `xl` for 60 / 72px hero CTAs.
   */
  size?: SkeuomorphicButtonSize;
  /**
   * Translucent Neutrals/Overlays/White face with no ring, for use on photos
   * (the "$650" button on the Vacation cards). Pair with `intent="inverseOnDark"`.
   */
  translucent?: boolean;
  className?: string;
};

type ButtonOnlyProps = CommonProps & {
  as?: 'button';
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled'>;

type AnchorOnlyProps = CommonProps & {
  as: 'a';
  href?: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>;

export type SkeuomorphicButtonProps = ButtonOnlyProps | AnchorOnlyProps;

const variantClass: Record<SkeuomorphicButtonVariant, string> = {
  primary: styles.variantPrimary!,
  secondary: styles.variantSecondary!,
  tertiary: styles.variantTertiary!,
};

const intentClass: Record<SkeuomorphicButtonIntent, string> = {
  neutral: styles.intentNeutral!,
  brand: styles.intentBrand!,
  success: styles.intentSuccess!,
  warning: styles.intentWarning!,
  error: styles.intentError!,
  inverseOnDark: styles.intentInverseOnDark!,
};

const sizeClass: Record<SkeuomorphicButtonSize, string> = {
  '2xs': styles.sizeXxs!,
  xs: styles.sizeXs!,
  sm: styles.sizeSm!,
  md: styles.sizeMd!,
  lg: styles.sizeLg!,
  xl: styles.sizeXl!,
};

const stateClass: Record<Exclude<SkeuomorphicButtonState, 'default'>, string> = {
  hover: styles.stateHover!,
  focused: styles.stateFocused!,
  pressed: styles.statePressed!,
};

/* Figma chevron glyphs (28-unit viewBox, stroke 2, rounded tip). The SVG
   has no fixed size: `.iconSlot svg` makes it follow the slot. */
const chevron = (d: string) => (
  <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* Figma 'arrow-left' */
const ArrowLeftIcon = chevron(
  'M16.3335 8.16667L11.3251 13.1751C10.8695 13.6306 10.8695 14.3694 11.3251 14.825L16.3335 19.8333',
);
/* Figma 'arrow-right' */
const ArrowRightIcon = chevron(
  'M11.6665 8.16667L16.6749 13.1751C17.1305 13.6306 17.1305 14.3694 16.6749 14.825L11.6665 19.8333',
);
/* Figma 'arrow-down' — the default only-icon glyph */
const ArrowDownIcon = chevron(
  'M8.1665 11.6667L13.1749 16.6751C13.6305 17.1306 14.3692 17.1306 14.8248 16.6751L19.8332 11.6667',
);

export const SkeuomorphicButton = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  SkeuomorphicButtonProps
>((props, ref) => {
  const {
    label,
    children,
    variant = 'primary',
    intent = 'neutral',
    pill = false,
    leftIcon = true,
    rightIcon = true,
    swapLeftIcon = null,
    swapRightIcon = null,
    onlyIcon = false,
    disabled = false,
    state = 'default',
    size,
    translucent = false,
    className,
    'aria-label': ariaLabel,
    ...rest
  } = props as CommonProps & {
    'aria-label'?: string;
    as?: 'button' | 'a';
    onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
    [key: string]: unknown;
  };

  const as = (props as { as?: 'button' | 'a' }).as ?? 'button';

  const classes = clsx(
    styles.button,
    variantClass[variant],
    intentClass[intent],
    pill && styles.pill,
    size && sizeClass[size],
    translucent && styles.translucent,
    onlyIcon && styles.onlyIcon,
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
    (rest as { onClick?: (e: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void }).onClick?.(
      event,
    );
  };

  const showLeftIcon = !onlyIcon && (leftIcon || swapLeftIcon != null);
  const showRightIcon = !onlyIcon && (rightIcon || swapRightIcon != null);

  const face = (
    <span className={styles.face}>
      {onlyIcon ? (
        <span className={styles.iconSlot} aria-hidden="true">
          {swapLeftIcon ?? children ?? ArrowDownIcon}
        </span>
      ) : (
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
      )}
    </span>
  );

  if (as === 'a') {
    const { href, target, rel, ...anchorRest } = rest as {
      href?: string;
      target?: string;
      rel?: string;
      [key: string]: unknown;
    };
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={classes}
        href={disabled ? undefined : href}
        target={target}
        rel={rel}
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel ?? (onlyIcon && typeof (children ?? label) === 'string' ? String(children ?? label) : undefined)}
        tabIndex={disabled ? -1 : undefined}
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        onClick={handleClick}
      >
        {face}
      </a>
    );
  }

  const { type = 'button', ...buttonRest } = rest as {
    type?: 'button' | 'submit' | 'reset';
    [key: string]: unknown;
  };
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      className={classes}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel ?? (onlyIcon && typeof (children ?? label) === 'string' ? String(children ?? label) : undefined)}
      tabIndex={disabled ? -1 : undefined}
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
      onClick={handleClick}
    >
      {face}
    </button>
  );
});

SkeuomorphicButton.displayName = 'SkeuomorphicButton';
