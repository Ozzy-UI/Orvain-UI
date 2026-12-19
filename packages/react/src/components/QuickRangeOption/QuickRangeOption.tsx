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

export type QuickRangeOptionSize = 'md' | 'lg';
export type QuickRangeOptionAlign = 'start' | 'center';

export interface QuickRangeOptionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma "State" axis. `hover` forces the hover look; the other values are toggled-on / disabled. */
  state?: QuickRangeOptionState;
  /** Figma "Pill" axis — full-radius rounding when true. */
  pill?: boolean;
  /** Figma "Border" axis — adds a 1px stroke (brand-coloured for `active-brand-border`). */
  border?: boolean;
  /** Height: `md` 36px (default) or `lg` 40px. A two-line option grows with its text. */
  size?: QuickRangeOptionSize;
  /** Where the label sits: `start` (default) or `center` (e.g. a time in a grid of slots). */
  align?: QuickRangeOptionAlign;
  /** Fill the width of the container instead of the fixed 168px. */
  fullWidth?: boolean;
  /** No fill at rest, for options that sit on a tinted rail. Hover and picked states keep their fill. */
  plain?: boolean;
  /** Not available any more: the label is struck through and the option is disabled. */
  taken?: boolean;
  /** Optional second, quieter line under the label (e.g. the date behind "Tomorrow"). */
  description?: ReactNode;
  /** Optional 16×16 icon rendered before the label (Figma "Swap Left Icon" slot). */
  leftIcon?: ReactNode;
  /** Optional 16×16 icon rendered after the label (Figma "Swap Right Icon" slot). */
  rightIcon?: ReactNode;
  /** Label text (Figma "Edit Text"), as a prop. Children win when both are given. */
  label?: string;
  /** Label content (Figma "Edit Text"). */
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
      size = 'md',
      align = 'start',
      fullWidth = false,
      plain = false,
      taken = false,
      description,
      leftIcon,
      rightIcon,
      label,
      children,
      className,
      disabled,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || taken || state === 'disabled';
    const hasDescription = description != null && description !== false;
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
          size === 'lg' && styles.sizeLg,
          align === 'center' && styles.alignCenter,
          fullWidth && styles.fullWidth,
          plain && styles.plain,
          hasDescription && styles.twoLine,
          stateClassMap[state],
          taken && styles.taken,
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
        {hasDescription ? (
          <span className={styles.text}>
            <span className={styles.label}>{children ?? label}</span>
            <span className={styles.description}>{description}</span>
          </span>
        ) : (
          <span className={styles.label}>{children ?? label}</span>
        )}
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
