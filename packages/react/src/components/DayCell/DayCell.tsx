import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/DayCell/DayCell.module.css';

export type DayCellType = 'basic' | 'marked' | 'range' | 'today';
export type DayCellState = 'default' | 'hover' | 'active' | 'disabled';
/** Cell edge in px. Unset keeps 40 (or the size a parent calendar sets). */
export type DayCellSize = 32 | 36 | 40;

/** `cell` = the square/round day cell. `bar` = a wide 44px cell that fills its column
 *  (e.g. a month name). `tab` = a day of a week strip: weekday above the cell, a dot or
 *  a tiny progress bar under it. */
export type DayCellLook = 'cell' | 'bar' | 'tab';

/** How a selected (`active`) cell is announced: `pressed` (a toggle, `aria-pressed`, default) or `selected`
 *  (`aria-selected`, for a cell that is an option of a listbox, a tab or a grid cell: give it that `role`). */
export type DayCellSelection = 'pressed' | 'selected';

export interface DayCellProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** Figma "Type" axis — visual mode of the cell. */
  type?: DayCellType;
  /** Figma "State" axis — `active` = selected, `hover` forces the hover look. */
  state?: DayCellState;
  /** Cell size in px: `32` (compact), `36` or `40`. Unset keeps today's 40 — or the size a
   *  parent calendar sets through `--day-cell-size`. */
  size?: DayCellSize;
  /** Shape of the part: `cell` (default), `bar` or `tab`. */
  look?: DayCellLook;
  /** `tab` look: the weekday shown above the cell, e.g. "Mon". */
  weekday?: ReactNode;
  /** `tab` look: share of the day that is done (0–1). Draws a tiny bar under the cell
   *  instead of the dot. */
  progress?: number | undefined;
  /** `tab` look: screen-reader text for the dot or bar, e.g. "has events" or "40% done". */
  markLabel?: string | undefined;
  /** `tab` look: your own mark under the cell (e.g. a bar with one part per event). It replaces the dot and
   *  the `progress` bar; hide it from screen readers and say it with `markLabel`. */
  below?: ReactNode;
  /** `cell` look: your own mark at the bottom of the cell, where the bottom dot sits (e.g. a small bar that
   *  shows how busy the day is). Decorative: say it in the cell's `aria-label`. */
  bottomMark?: ReactNode;
  /** A day outside the period on screen: quieter text. Today, selected and disabled keep their own colours. */
  muted?: boolean;
  /** How a selected cell is announced. Default `pressed`. */
  selection?: DayCellSelection;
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
  /** Footer label string (Figma default; `common.today` "Today"). */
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
      look = 'cell',
      weekday,
      progress,
      markLabel,
      below,
      bottomMark,
      muted = false,
      selection = 'pressed',
      pill = false,
      size,
      border = false,
      showTopMark = true,
      showBottomMark = true,
      marked = false,
      filled = false,
      footerTag = false,
      footerLabel: footerLabelProp,
      footerIcon,
      children,
      className,
      disabled,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const footerLabel = footerLabelProp ?? t('common.today');
    const isDisabled = disabled || state === 'disabled';
    const isMarked = marked || type === 'marked';
    const isTab = look === 'tab';
    const percent = progress != null ? Math.round(Math.min(1, Math.max(0, progress)) * 100) : null;

    return (
      <button
        ref={ref}
        type="button"
        disabled={isDisabled}
        aria-pressed={selection === 'pressed' ? state === 'active' || undefined : undefined}
        aria-selected={selection === 'selected' ? state === 'active' : undefined}
        aria-current={type === 'today' ? 'date' : undefined}
        className={clsx(
          styles.root,
          typeClass[type],
          size === 32 && styles.size32,
          size === 36 && styles.size36,
          look === 'bar' && styles.lookBar,
          isTab && styles.lookTab,
          (pill || look !== 'cell') && styles.pill,
          border && styles.bordered,
          filled && styles.filled,
          muted && styles.muted,
          stateClass[state],
          className,
        )}
        data-type={type}
        data-state={state}
        data-size={size}
        {...rest}
      >
        {isTab && weekday != null && <span className={styles.weekday}>{weekday}</span>}
        <span className={styles.cell} data-day-cell="">
          <span className={styles.cellLabel}>{children}</span>
          {!isTab && isMarked && showTopMark && !footerTag && (
            <span className={styles.markTop} aria-hidden="true" />
          )}
          {!isTab && isMarked && showBottomMark && !footerTag && (
            <span className={styles.markBottom} aria-hidden="true" />
          )}
          {!isTab && bottomMark != null && (
            <span className={styles.markOwn} aria-hidden="true">
              {bottomMark}
            </span>
          )}
        </span>
        {isTab && (
          <span className={styles.below}>
            {below != null ? (
              below
            ) : percent != null ? (
              <span className={styles.progress} data-day-progress={percent}>
                <span className={styles.progressFill} style={{ width: `${percent}%` }} />
              </span>
            ) : (
              isMarked && <span className={styles.dot} />
            )}
            {markLabel != null && <VisuallyHidden>{markLabel}</VisuallyHidden>}
          </span>
        )}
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
