import {
  forwardRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Checkbox, type CheckboxProps } from '../Checkbox';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconArrowDown01, iconArrowUp01, iconSortUpDown } from '@orvain/icons';
import { useInTableRow } from '../Table/TableContext';
import styles from '@orvain/styles/components/TableHeaderCell/TableHeaderCell.module.css';

/** Figma "State" axis. */
export type TableHeaderCellState = 'default' | 'disabled' | 'empty';

/** Figma "Border Direction" axis. Each name draws exactly the sides it names
 *  (`'top-right'` = top + right), same as `TableCell`. */
export type TableHeaderCellBorderDirection =
  | 'none-tint'
  | 'none'
  | 'top'
  | 'bottom'
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'full';

/** Sort state of a sortable column (Figma "Sorting Icons [1.0]": Default / Up / Down).
 *  Mirrors the `aria-sort` values. */
export type TableHeaderCellSortDirection = 'none' | 'ascending' | 'descending';

/** Horizontal alignment of the label (e.g. `'end'` for numeric columns,
 *  `'center'` for a centred status pill). */
export type TableCellAlign = 'start' | 'center' | 'end';

export interface TableHeaderCellProps
  extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Figma "State" axis. Defaults to `'default'`. */
  state?: TableHeaderCellState;
  /** Figma "Border Direction" axis. Defaults to `'none-tint'` (Figma default). */
  borderDirection?: TableHeaderCellBorderDirection;
  /** Figma "editText" — column label. */
  label?: ReactNode;
  /** Figma "Checkbox?" — render the leading select-all checkbox. */
  showCheckbox?: boolean;
  /** Figma "Sorting?" — render the trailing sort affordance (double chevron). */
  sorting?: boolean;
  /**
   * Makes the column sortable: the label + icon become a `<button>`, the
   * cell gets `aria-sort`, and the icon follows the state (chevron up /
   * down when sorted). Leave undefined for a static (decorative) sort icon.
   * Requires `sorting`.
   */
  sortDirection?: TableHeaderCellSortDirection;
  /** Fired when the sort button is activated (click / Enter / Space). */
  onSort?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Label alignment. Defaults to `'start'`. */
  align?: TableCellAlign;
  /** Accessible label for the select-all checkbox. */
  checkboxAriaLabel?: string;
  /** Passthrough props to wire the select-all `<Checkbox>` (checked, onChange, …).
   *  @example <TableHeaderCell checkboxProps={{ indeterminate: true, brand: true }} /> */
  checkboxProps?: Partial<CheckboxProps>;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <TableHeaderCell iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

/**
 * Physical edges drawn for each Border Direction. Names map literally, like
 * `TableCell`. (Figma's header set draws its four diagonal variants
 * mirrored — "Top + Right" as top + left — which is a naming defect in the
 * Figma file, not the intended look.)
 */
const BORDER_EDGES: Record<
  TableHeaderCellBorderDirection,
  { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean }
> = {
  'none-tint': {},
  none: {},
  top: { top: true },
  bottom: { bottom: true },
  'top-right': { top: true, right: true },
  'top-left': { top: true, left: true },
  'bottom-right': { bottom: true, right: true },
  'bottom-left': { bottom: true, left: true },
  full: { top: true, right: true, bottom: true, left: true },
};

/**
 * Sort glyph per state. Unsorted = Figma's own header-cell glyph "Icons/sort"
 * (16×16, 1px stroke, node 4930:11304). Sorted = Figma "Sorting Icons [1.0]"
 * (4930:11311) Up / Down flat chevrons, the same glyphs `SortIcon` uses,
 * scaled into the 16px slot.
 */
const SORT_ICON = {
  none: iconSortUpDown,
  ascending: iconArrowUp01,
  descending: iconArrowDown01,
} as const;

export const TableHeaderCell = forwardRef<HTMLElement, TableHeaderCellProps>(
  (
    {
      state = 'default',
      borderDirection = 'none-tint',
      label,
      showCheckbox = true,
      sorting = true,
      sortDirection,
      onSort,
      align = 'start',
      checkboxAriaLabel = 'Select all rows',
      checkboxProps,
      className,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const inTableRow = useInTableRow();
    const Tag = inTableRow ? 'th' : 'div';
    const isEmpty = state === 'empty';
    const isDisabled = state === 'disabled';
    const isSortable = sorting && sortDirection !== undefined && !isEmpty;
    const edges = BORDER_EDGES[borderDirection];

    const labelContent = (
      <>
        <span
          className={styles.labelText}
          title={typeof label === 'string' ? label : undefined}
        >
          {label}
        </span>
        {sorting && (
          <span className={styles.sortIcon} aria-hidden="true">
            <IconBase icon={SORT_ICON[sortDirection ?? 'none']} size={16} {...iconProps} />
          </span>
        )}
      </>
    );

    return (
      <Tag
        ref={ref as never}
        role="columnheader"
        scope={inTableRow ? 'col' : undefined}
        aria-sort={isSortable ? sortDirection : undefined}
        aria-disabled={isDisabled || undefined}
        className={clsx(
          styles.root,
          borderDirection === 'none-tint' && styles.tint,
          isDisabled && styles.disabled,
          isEmpty && styles.empty,
          className,
        )}
        data-state={state}
        data-align={align}
        data-border-direction={borderDirection}
        data-border-top={edges.top || undefined}
        data-border-right={edges.right || undefined}
        data-border-bottom={edges.bottom || undefined}
        data-border-left={edges.left || undefined}
        {...rest}
      >
        {/* An empty column header still names its column (e.g. "Actions"). */}
        {isEmpty && label != null && <span className={styles.srOnly}>{label}</span>}
        {!isEmpty && (
          <>
            {showCheckbox && (
              <Checkbox
                aria-label={checkboxAriaLabel}
                disabled={isDisabled}
                {...checkboxProps}
              />
            )}
            <span className={styles.label}>
              {isSortable ? (
                <button
                  type="button"
                  className={styles.sortButton}
                  disabled={isDisabled}
                  onClick={onSort}
                >
                  {labelContent}
                </button>
              ) : (
                labelContent
              )}
            </span>
          </>
        )}
      </Tag>
    );
  },
);

TableHeaderCell.displayName = 'TableHeaderCell';
