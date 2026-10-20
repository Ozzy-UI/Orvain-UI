import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FlatTertiaryButton/FlatTertiaryButton.module.css';

export type FlatTertiaryButtonIntent =
  | 'neutral'
  | 'inverseOnDark'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error';

export type FlatTertiaryButtonState =
  | 'default'
  | 'hover'
  | 'focused'
  | 'active'
  | 'active-tint'
  | 'disabled';

/** Figma "Component Tokens" size modes: 2xs 24 · xs 32 · sm 40 · md 44 · lg 48 · xl 52. */
export type FlatTertiaryButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type BaseProps = {
  label?: string;
  children?: ReactNode;
  intent?: FlatTertiaryButtonIntent;
  state?: FlatTertiaryButtonState;
  /** Defaults to `xl` (52px). */
  size?: FlatTertiaryButtonSize;
  leftIcon?: boolean;
  rightIcon?: boolean;
  swapLeftIcon?: ReactNode | null;
  swapRightIcon?: ReactNode | null;
  disabled?: boolean;
  className?: string;
};

/** Icon-only buttons have no visible label: name them with the native
 *  `aria-label` (falls back to a string `label` / `children`). */
type CommonProps = BaseProps & { onlyIcon?: boolean };

type ButtonOnlyProps = CommonProps & {
  as?: 'button';
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled'>;

type AnchorOnlyProps = CommonProps & {
  as: 'a';
  href?: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>;

export type FlatTertiaryButtonProps = ButtonOnlyProps | AnchorOnlyProps;

const intentClass: Record<FlatTertiaryButtonIntent, string> = {
  neutral: styles.intentNeutral!,
  inverseOnDark: styles.intentInverseOnDark!,
  brand: styles.intentBrand!,
  success: styles.intentSuccess!,
  warning: styles.intentWarning!,
  error: styles.intentError!,
};

const stateClass: Record<Exclude<FlatTertiaryButtonState, 'default'>, string> = {
  hover: styles.stateHover!,
  focused: styles.stateFocused!,
  active: styles.stateActive!,
  'active-tint': styles.stateActiveTint!,
  disabled: styles.disabled!,
};

// xl is the .root default — no class needed.
const sizeClass: Record<Exclude<FlatTertiaryButtonSize, 'xl'>, string> = {
  '2xs': styles.sizeXxs!,
  xs: styles.sizeXs!,
  sm: styles.sizeSm!,
  md: styles.sizeMd!,
  lg: styles.sizeLg!,
};

// Figma chevrons: 12-unit viewBox, 0.8 stroke (≈1.87px at 28px), round caps.
const ChevronLeftIcon = (
  <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M7 3.5L4.85356 5.64645C4.65829 5.8417 4.65829 6.1583 4.85356 6.35355L7 8.5"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronRightIcon = (
  <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M5 3.5L7.14645 5.64645C7.3417 5.8417 7.3417 6.1583 7.14645 6.35355L5 8.5"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Figma's arrow-down is drawn at 2px on a 28px slot → 0.857 in the 12-unit box.
const ChevronDownIcon = (
  <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M3.5 5L5.64645 7.14645C5.8417 7.3417 6.1583 7.3417 6.35355 7.14645L8.5 5"
      stroke="currentColor"
      strokeWidth={0.857}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const FlatTertiaryButton = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  FlatTertiaryButtonProps
>((props, ref) => {
  const {
    label,
    children,
    intent = 'neutral',
    state = 'default',
    size = 'xl',
    onlyIcon = false,
    leftIcon = true,
    rightIcon = true,
    swapLeftIcon = null,
    swapRightIcon = null,
    disabled = false,
    className,
    'aria-label': ariaLabel,
    ...rest
  } = props as BaseProps & {
    'aria-label'?: string;
    onlyIcon?: boolean;
    as?: 'button' | 'a';
    onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
    [key: string]: unknown;
  };

  const as = (props as { as?: 'button' | 'a' }).as ?? 'button';

  // disabled prop wins over state prop for behavioral semantics; visual state
  // is also forced to disabled.
  const effectiveState: FlatTertiaryButtonState = disabled ? 'disabled' : state;
  const isVisuallyDisabled = effectiveState === 'disabled';
  const stateForced = effectiveState !== 'default';

  const classes = clsx(
    styles.root,
    intentClass[intent],
    size !== 'xl' && sizeClass[size],
    onlyIcon && styles.onlyIcon,
    stateForced && effectiveState !== 'disabled' && styles.stateForced,
    effectiveState !== 'default' && stateClass[effectiveState],
    className,
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (isVisuallyDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    (rest as { onClick?: (e: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void }).onClick?.(
      event,
    );
  };

  const handleSink = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (isVisuallyDisabled) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const showLeftIcon = !onlyIcon && (leftIcon || swapLeftIcon != null);
  const showRightIcon = !onlyIcon && (rightIcon || swapRightIcon != null);

  // The icon is always decorative — the button's name comes from `aria-label`.
  // (Previously this was `aria-hidden={ariaLabel ? undefined : true}`, which
  // hid the only content precisely when no label was supplied, leaving the
  // button with no accessible name at all.)
  const content = onlyIcon ? (
    <span className={styles.iconSlot} aria-hidden="true">
      {swapLeftIcon ?? children ?? ChevronDownIcon}
    </span>
  ) : (
    <>
      {showLeftIcon && (
        <span className={styles.iconSlot} aria-hidden="true">
          {swapLeftIcon ?? ChevronLeftIcon}
        </span>
      )}
      <span className={styles.label}>{children ?? label}</span>
      {showRightIcon && (
        <span className={styles.iconSlot} aria-hidden="true">
          {swapRightIcon ?? ChevronRightIcon}
        </span>
      )}
    </>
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
        href={isVisuallyDisabled ? undefined : href}
        target={target}
        rel={rel}
        aria-disabled={isVisuallyDisabled || undefined}
        aria-label={ariaLabel ?? (onlyIcon && typeof (children ?? label) === 'string' ? String(children ?? label) : undefined)}
        tabIndex={isVisuallyDisabled ? -1 : undefined}
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        onClick={handleClick}
        onMouseDown={handleSink}
        onMouseUp={handleSink}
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
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      className={classes}
      aria-disabled={isVisuallyDisabled || undefined}
      aria-label={ariaLabel ?? (onlyIcon && typeof (children ?? label) === 'string' ? String(children ?? label) : undefined)}
      tabIndex={isVisuallyDisabled ? -1 : undefined}
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
      onClick={handleClick}
      onMouseDown={handleSink}
      onMouseUp={handleSink}
    >
      {content}
    </button>
  );
});

FlatTertiaryButton.displayName = 'FlatTertiaryButton';
