import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/QuickRangeOption/QuickRangeOption.module.css';

export type QuickRangeOptionState =
  | 'default'
  | 'hover'
  | 'active'
  | 'active-brand'
  | 'active-brand-border'
  | 'disabled';

export interface QuickRangeOptionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma "State" axis. `hover` forces the hover look; the other values are toggled-on / disabled. */
  state?: QuickRangeOptionState;
  /** Figma "Pill" axis — full-radius rounding when true. */
  pill?: boolean;
  /** Figma "Border" axis — adds a 1px stroke (1.5px bottom for `active-brand-border`). */
  border?: boolean;
  /** Optional 16×16 icon rendered before the label (Figma "Swap Left Icon" slot). */
  leftIcon?: ReactNode;
  /** Optional 16×16 icon rendered after the label (Figma "Swap Right Icon" slot). */
  rightIcon?: ReactNode;
  /** Label text (Figma "Edit Text"). */
  children?: ReactNode;
}

const stateClassMap: Record<QuickRangeOptionState, string | undefined> = {
  default:               undefined,
  hover:                 styles.stateHover,
  active:                styles.stateActive,
  'active-brand':        styles.stateActiveBrand,
  'active-brand-border': styles.stateActiveBrandBorder,
  disabled:              styles.stateDisabled,
};

const PRESSED_STATES = new Set<QuickRangeOptionState>([
  'active',
  'active-brand',
  'active-brand-border',
]);

export const QuickRangeOption = forwardRef<HTMLButtonElement, QuickRangeOptionProps>(
  (
    {
      state = 'default',
      pill = false,
      border = false,
      leftIcon,
      rightIcon,
      children,
      className,
      disabled,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || state === 'disabled';
    const isPressed = PRESSED_STATES.has(state);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-pressed={isPressed || undefined}
        className={clsx(
          styles.root,
          pill && styles.pill,
          border && styles.bordered,
          stateClassMap[state],
          className,
        )}
        data-state={state}
        {...rest}
      >
        {leftIcon != null && (
          <span className={styles.iconSlot} aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <span className={styles.label}>{children}</span>
        {rightIcon != null && (
          <span className={styles.iconSlot} aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    );
  },
);

QuickRangeOption.displayName = 'QuickRangeOption';
