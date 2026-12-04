import { forwardRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconArrowUp } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import { FlatButton } from '../FlatButton';
import { useInTableRow } from './TableContext';
import styles from '@orvain/styles/components/TableSortHeader/TableSortHeader.module.css';

/** Sort state of the column; mirrors the `aria-sort` values. */
export type TableSortHeaderSort = 'none' | 'ascending' | 'descending';

/** Weight of the label: `sentence` (default, as authored, 12px semibold) or `overline` (the same size, bold). Never uppercase. */
export type TableSortHeaderLabelCase = 'overline' | 'sentence';

export interface TableSortHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onClick'> {
  /** Column label, in sentence case. */
  label: ReactNode;
  /** Sort state. Setting it (even `'none'`) makes the column sortable: the label and arrow become a
   *  `<button>` and the header gets `aria-sort`. Leave it out for a plain, unsortable header. */
  sort?: TableSortHeaderSort;
  /** Fired when the header button is activated (click, Enter or Space). Cycle the state in the caller. */
  onSort?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** `'end'` right-aligns the header and puts the arrow first, for numeric columns. Default `'start'`. */
  align?: 'start' | 'end';
  /** `sentence` draws the label as authored (12px, semibold); `overline` is the bold step. Default `sentence`. */
  labelCase?: TableSortHeaderLabelCase;
  /** Roving-grid hooks, for a header that is one stop of an ARIA grid: when the header is sortable, its `data-*`
   *  attributes (`data-stop`, …) and `tabIndex` go to the inner `<button>` (the focusable element), not the
   *  cell. A header without `sort` keeps them on the cell. */
  tabIndex?: number;
  /** Accessible name of the button when the label is not plain text. Defaults to the label text. */
  buttonLabel?: string;
  /** Renders only the sort button and arrow (no `th` / `columnheader` element), to sit inside a grid's own header cell, which
   *  then carries `aria-sort`. Needs `sort`. `data-*`, `tabIndex`, `className` and `buttonLabel` go to the button; same look. */
  bare?: boolean;
}

/**
 * TableSortHeader — a clickable column header for `Table`: a sentence-case label plus a sort arrow that
 * fades in on hover and focus and turns for descending. The trigger is a FlatButton (tertiary, pill).
 * Renders a `<th scope="col" aria-sort>` inside a `TableRow`, a `role="columnheader"` `<div>` elsewhere.
 */
export const TableSortHeader = forwardRef<HTMLElement, TableSortHeaderProps>(
  ({ label, sort, onSort, align = 'start', labelCase = 'sentence', buttonLabel, className, tabIndex, bare = false, ...rest }, ref) => {
    const inTableRow = useInTableRow();
    const Tag = inTableRow ? 'th' : 'div';
    const sortable = sort !== undefined;
    // Sortable: the button is the focusable element, so the roving-grid hooks belong on it.
    const forwarded: Record<string, unknown> = {};
    const cellProps: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) (sortable && k.startsWith('data-') ? forwarded : cellProps)[k] = v;
    if (sortable && tabIndex !== undefined) forwarded.tabIndex = tabIndex;
    else if (tabIndex !== undefined) cellProps.tabIndex = tabIndex;
    const caseMark = labelCase === 'overline' ? 'overline' : undefined;
    const trigger = (extra: Record<string, unknown>, cls: string | undefined, onClick: typeof onSort, ref?: unknown) => (
      <FlatButton
        {...(ref ? { ref: ref as never } : {})}
        variant="tertiary"
        intent="neutral"
        size="3xs"
        pill
        leftIcon={false}
        rightIcon={false}
        {...(align === 'end' ? { swapLeftIcon: arrow } : { swapRightIcon: arrow })}
        className={clsx(styles.button, sort !== 'none' && styles.sorted, cls)}
        aria-label={buttonLabel}
        data-align={align}
        data-dir={sort}
        data-case={caseMark}
        onClick={onClick}
        {...extra}
      >
        <span className={styles.label}>{label}</span>
      </FlatButton>
    );
    const arrow = (
      <span className={styles.arrow} aria-hidden="true">
        <IconBase icon={iconArrowUp} size={14} />
      </span>
    );
    if (bare && sortable) {
      return trigger({ ...(rest as Record<string, unknown>), ...(tabIndex !== undefined ? { tabIndex } : {}) }, clsx(styles.bare, className), onSort, ref);
    }
    return (
      <Tag
        ref={ref as never}
        role="columnheader"
        scope={inTableRow ? 'col' : undefined}
        aria-sort={sortable ? sort : undefined}
        className={clsx(styles.root, className)}
        data-align={align}
        data-sort={sortable ? sort : undefined}
        data-case={caseMark}
        {...cellProps}
      >
        {sortable ? (
          trigger(forwarded, undefined, onSort)
        ) : (
          <span className={styles.label}>{label}</span>
        )}
      </Tag>
    );
  },
);

TableSortHeader.displayName = 'TableSortHeader';
