import { titleWhenCut } from '@orvain/utils';
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FlatButton/FlatButtonRaised.module.css';
import mirror from '@orvain/styles/components/Icon/IconBase.module.css';

/** Intents the raised face draws. Others fall back to `neutral`. */
export type FlatButtonRaisedIntent = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'inverseOnDark';
/** Fixed scale of the raised face: 2xs 24 · xs 32 · sm 40 · md 48 · lg 60 · xl 72. */
export type FlatButtonRaisedSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface FlatButtonRaisedProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'rel' | 'target'> {
  label?: string;
  children?: ReactNode;
  variant: 'primary' | 'secondary';
  intent: FlatButtonRaisedIntent;
  pill?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  /** Icon-only face: shows `swapSoloIcon` (or the down chevron) and takes the label as its name. */
  onlyIcon?: boolean;
  swapSoloIcon?: ReactNode | null;
  state?: 'default' | 'hover' | 'focused' | 'pressed';
  /** Omit to follow the viewport (32 / 40 / 48px at the Figma breakpoints). */
  size?: FlatButtonRaisedSize | undefined;
  translucent?: boolean;
  href?: string | undefined;
  target?: string | undefined;
  rel?: string | undefined;
}

const intentClass: Record<FlatButtonRaisedIntent, string> = {
  neutral: styles.intentNeutral!,
  brand: styles.intentBrand!,
  success: styles.intentSuccess!,
  warning: styles.intentWarning!,
  error: styles.intentError!,
  inverseOnDark: styles.intentInverseOnDark!,
};

const sizeClass: Record<FlatButtonRaisedSize, string> = {
  '2xs': styles.sizeXxs!,
  xs: styles.sizeXs!,
  sm: styles.sizeSm!,
  md: styles.sizeMd!,
  lg: styles.sizeLg!,
  xl: styles.sizeXl!,
};

const stateClass = {
  hover: styles.stateHover!,
  focused: styles.stateFocused!,
  pressed: styles.statePressed!,
};

/* Figma chevron glyphs (28-unit viewBox, stroke 2, rounded tip). The SVG
   has no fixed size: `.iconSlot svg` makes it follow the slot. */
const chevron = (d: string, className?: string) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowLeftIcon = chevron(
  'M16.3335 8.16667L11.3251 13.1751C10.8695 13.6306 10.8695 14.3694 11.3251 14.825L16.3335 19.8333',
  mirror.mirrorRtl,
);
const ArrowRightIcon = chevron(
  'M11.6665 8.16667L16.6749 13.1751C17.1305 13.6306 17.1305 14.3694 16.6749 14.825L11.6665 19.8333',
  mirror.mirrorRtl,
);
const ArrowDownIcon = chevron(
  'M8.1665 11.6667L13.1749 16.6751C13.6305 17.1306 14.3692 17.1306 14.8248 16.6751L19.8332 11.6667',
);

/**
 * The raised (skeuomorphic) face of `FlatButton depth="raised"`: a solid fill with a
 * highlight and soft drops, flat on press. Internal; reach it through FlatButton.
 */
export const FlatButtonRaised = forwardRef<HTMLButtonElement | HTMLAnchorElement, FlatButtonRaisedProps>(
  (
    {
      label,
      children,
      variant,
      intent,
      pill = false,
      leftIcon = true,
      rightIcon = true,
      swapLeftIcon = null,
      swapRightIcon = null,
      onlyIcon = false,
      swapSoloIcon = null,
      disabled = false,
      state = 'default',
      size,
      translucent = false,
      className,
      href,
      target,
      rel,
      type = 'button',
      'aria-label': ariaLabel,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const classes = clsx(
      styles.button,
      variant === 'secondary' ? styles.variantSecondary : styles.variantPrimary,
      intentClass[intent] ?? intentClass.neutral,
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
      onClick?.(event as MouseEvent<HTMLButtonElement>);
    };

    const content = children ?? label;
    const name = ariaLabel ?? (onlyIcon && typeof content === 'string' ? content : undefined);
    const showLeftIcon = !onlyIcon && (leftIcon || swapLeftIcon != null);
    const showRightIcon = !onlyIcon && (rightIcon || swapRightIcon != null);

    const face = (
      <span className={styles.face}>
        {onlyIcon ? (
          <span className={styles.iconSlot} aria-hidden="true">
            {swapSoloIcon ?? swapLeftIcon ?? ArrowDownIcon}
          </span>
        ) : (
          <>
            {showLeftIcon && (
              <span className={styles.iconSlot} aria-hidden="true">
                {swapLeftIcon ?? ArrowLeftIcon}
              </span>
            )}
            <span className={clsx(styles.label, typeof content === 'string' && styles.labelText)} onPointerEnter={titleWhenCut}>
              {content}
            </span>
            {showRightIcon && (
              <span className={styles.iconSlot} aria-hidden="true">
                {swapRightIcon ?? ArrowRightIcon}
              </span>
            )}
          </>
        )}
      </span>
    );

    if (href !== undefined) {
      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          className={classes}
          href={disabled ? undefined : href}
          target={target}
          rel={rel}
          aria-disabled={disabled || undefined}
          aria-label={name}
          tabIndex={disabled ? -1 : undefined}
          {...(rest as Record<string, unknown>)}
          onClick={handleClick}
        >
          {face}
        </a>
      );
    }

    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        className={classes}
        aria-disabled={disabled || undefined}
        aria-label={name}
        tabIndex={disabled ? -1 : undefined}
        {...rest}
        onClick={handleClick}
      >
        {face}
      </button>
    );
  },
);

FlatButtonRaised.displayName = 'FlatButtonRaised';
