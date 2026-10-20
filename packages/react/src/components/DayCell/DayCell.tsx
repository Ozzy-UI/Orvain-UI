import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/DayCell/DayCell.module.css';

export type DayCellType = 'basic' | 'marked' | 'range' | 'today';
export type DayCellState = 'default' | 'hover' | 'active' | 'disabled';

export interface DayCellProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** Figma "Type" axis — visual mode of the cell. */
  type?: DayCellType;
  /** Figma "State" axis — `active` = selected, `hover` forces the hover look. */
  state?: DayCellState;
  /** Figma "Pill" axis — full-radius circle when true. */
  pill?: boolean;
  /** Figma "Border" axis — adds 1px Neutrals/Border/Subtle stroke. No-op for `type='today'`. */
  border?: boolean;
  /** Figma "Show Top Mark" — top dot, only rendered when `type='marked'`. */
  showTopMark?: boolean;
  /** Figma "Show Bottom Mark" — bottom dot, only rendered when `type='marked'`. */
  showBottomMark?: boolean;
  /** Show the marker dots on any type, e.g. today when it also has events (website blocks). */
  marked?: boolean;
  /** Neutrals/Surface/Subtle fill, e.g. the bookable days of a booking calendar. */
  filled?: boolean;
  /** Figma "Footer Tag" — render footer area below the cell. */
  footerTag?: boolean;
  /** Footer label string (Figma default 'Today'). */
  footerLabel?: string;
  /** Footer icon — typically an `<Icon size={12} />`. Decorative; pass `null` to omit. */
  footerIcon?: ReactNode;
  /** Day number / cell label. */
  children?: ReactNode;
}

const typeClass: Record<DayCellType, string | undefined> = {
  basic:  undefined,
  marked: undefined,
  range:  styles.typeRange,
  today:  styles.typeToday,
};

const stateClass: Record<DayCellState, string | undefined> = {
  default:  undefined,
  hover:    styles.stateHover,
  active:   styles.stateActive,
  disabled: styles.stateDisabled,
};

export const DayCell = forwardRef<HTMLButtonElement, DayCellProps>(
  (
    {
      type = 'basic',
      state = 'default',
      pill = false,
      border = false,
      showTopMark = true,
      showBottomMark = true,
      marked = false,
      filled = false,
      footerTag = false,
      footerLabel = 'Today',
      footerIcon,
      children,
      className,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || state === 'disabled';
    const isMarked = marked || type === 'marked';

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        aria-pressed={state === 'active' || undefined}
        aria-current={type === 'today' ? 'date' : undefined}
        className={clsx(
          styles.root,
          typeClass[type],
          pill && styles.pill,
          border && styles.bordered,
          filled && styles.filled,
          stateClass[state],
          className,
        )}
        data-type={type}
        data-state={state}
        {...rest}
      >
        <span className={styles.cell}>
          <span className={styles.cellLabel}>{children}</span>
          {isMarked && showTopMark && !footerTag && (
            <span className={styles.markTop} aria-hidden="true" />
          )}
          {isMarked && showBottomMark && !footerTag && (
            <span className={styles.markBottom} aria-hidden="true" />
          )}
        </span>
        {footerTag && (
          <span className={styles.footer}>
            {footerIcon != null && (
              <span className={styles.footerIcon} aria-hidden="true">
                {footerIcon}
              </span>
            )}
            <span className={styles.footerLabel}>{footerLabel}</span>
          </span>
        )}
      </button>
    );
  },
);

DayCell.displayName = 'DayCell';
