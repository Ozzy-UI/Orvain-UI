import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';

export type FlatButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type FlatButtonIntent = 'brand' | 'neutral' | 'success' | 'warning' | 'error' | 'inverseOnDark';
export type FlatButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/** Figma defines only `lg` (60px; Tertiary 52px; icon-only 60 / 42px). Other sizes are opt-in. */
export type FlatButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface FlatButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children?: ReactNode;
  label?: string;
  variant?: FlatButtonVariant;
  intent?: FlatButtonIntent;
  pill?: boolean;
  /** Renders only the icon; the label becomes the accessible name (an explicit `aria-label` wins). */
  iconOnly?: boolean;
  loading?: boolean;
  state?: FlatButtonState;
  /** Geometry scale. Defaults to `lg`, the Figma size. */
  size?: FlatButtonSize;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  swapSoloIcon?: ReactNode | null;
  /** Renders the button as a link (`<a href>`) for actions that navigate. */
  href?: string;
}

const stateClass: Record<Exclude<FlatButtonState, 'default'>, string> = {
  hover: styles.stateHover!,
  focused: styles.stateFocused!,
  pressed: styles.statePressed!,
};

const variantClass: Record<FlatButtonVariant, string> = {
  primary: styles.variantPrimary!,
  secondary: styles.variantSecondary!,
  tertiary: styles.variantTertiary!,
};

const intentClass: Record<FlatButtonIntent, string> = {
  brand: styles.intentBrand!,
  neutral: styles.intentNeutral!,
  success: styles.intentSuccess!,
  warning: styles.intentWarning!,
  error: styles.intentError!,
  inverseOnDark: styles.intentInverseOnDark!,
};

/* Figma Icons/arrow-left / arrow-right / arrow-down: 12-unit viewBox, 0.8 stroke,
   rounded tip. Sized by the icon slot (--btn-icon-size, 28px at the Figma size). */
const chevron = (d: string) => (
  <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronLeftIcon = chevron('M7 3.5L4.854 5.646a.5.5 0 0 0 0 .708L7 8.5');
const ChevronRightIcon = chevron('M5 3.5l2.146 2.146a.5.5 0 0 1 0 .708L5 8.5');
const ChevronDownIcon = chevron('M3.5 5l2.146 2.146a.5.5 0 0 0 .708 0L8.5 5');

export const FlatButton = forwardRef<HTMLButtonElement, FlatButtonProps>(
  (
    {
      children,
      label,
      variant = 'primary',
      intent = 'brand',
      pill = false,
      iconOnly = false,
      loading = false,
      state = 'default',
      size = 'lg',
      leftIcon = true,
      rightIcon = true,
      swapLeftIcon = null,
      swapRightIcon = null,
      swapSoloIcon = null,
      disabled,
      className,
      type = 'button',
      href,
      ...rest
    },
    ref,
  ) => {
    const { onClick, 'aria-label': ariaLabelProp, 'aria-disabled': ariaDisabledProp, 'aria-busy': ariaBusyProp, ...restProps } = rest;
    const labelContent = children ?? label;
    const name = typeof labelContent === 'string' ? labelContent : undefined;

    const classes = clsx(
      styles.button,
      variantClass[variant],
      intentClass[intent],
      pill && styles.pill,
      iconOnly && styles.iconOnly,
      loading && styles.loading,
      disabled && styles.disabled,
      state !== 'default' && stateClass[state],
      className,
    );

    const showLeftIcon = !iconOnly && (leftIcon || swapLeftIcon != null);
    const showRightIcon = !iconOnly && (rightIcon || swapRightIcon != null);

    // A navigating button is a link; it keeps the button's look and states.
    const Root = (href != null ? 'a' : 'button') as 'button';
    const rootTagProps = href != null ? { href: disabled ? undefined : href } : { type, disabled };

    return (
      <Root
        ref={ref}
        {...rootTagProps}
        {...restProps}
        data-size={size}
        aria-busy={loading || ariaBusyProp || undefined}
        aria-disabled={loading || ariaDisabledProp || undefined}
        aria-label={iconOnly ? (ariaLabelProp ?? name) : ariaLabelProp}
        className={classes}
        onClick={(e) => {
          if (loading) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
      >
        {loading && (
          <span className={styles.spinner} aria-hidden="true">
            <span className={styles.spinnerIcon} />
          </span>
        )}

        <span className={styles.content}>
          {iconOnly ? (
            <span className={styles.iconSlot} aria-hidden="true">
              {swapSoloIcon ?? ChevronDownIcon}
            </span>
          ) : (
            <>
              {showLeftIcon && (
                <span className={styles.iconSlot} aria-hidden="true">
                  {swapLeftIcon ?? ChevronLeftIcon}
                </span>
              )}
              <span>{children ?? label}</span>
              {showRightIcon && (
                <span className={styles.iconSlot} aria-hidden="true">
                  {swapRightIcon ?? ChevronRightIcon}
                </span>
              )}
            </>
          )}
        </span>
      </Root>
    );
  },
);

FlatButton.displayName = 'FlatButton';
