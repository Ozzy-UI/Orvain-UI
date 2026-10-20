import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { TableContext, TableRowContext, useInTable } from './TableContext';
import styles from '@orvain/styles/components/Table/Table.module.css';

export interface TableProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional toolbar slot (e.g. `<TableToolbar />`) rendered above the grid. */
  toolbar?: ReactNode;
  /** Header band + body rows — compose `TableRow` + Table*Cell components.
   *  `TableRow header` rows are placed in `<thead>`, all others in `<tbody>`. */
  children?: ReactNode;
  /** Phone layout (viewport ≤ 767px, `breakpoint.mobile.max`). `'scroll'`
   *  (default) keeps the grid and scrolls it sideways; `'cards'` stacks every
   *  body row into a bordered card, hides the header band visually (it stays
   *  in the accessibility tree) and shows each cell's `columnLabel` before its
   *  value (orvain.dev tables, design-approved). Desktop is unchanged. */
  mobileLayout?: TableMobileLayout;
}

export type TableMobileLayout = 'scroll' | 'cards';

/** Flattens arrays and fragments so `.map()`-ed / fragment-wrapped rows are split too. */
function flattenRows(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenRows(child.props.children)
      : [child],
  );
}

const isHeaderRow = (node: ReactNode) =>
  isValidElement(node) &&
  node.type === TableRow &&
  Boolean((node as ReactElement<TableRowProps>).props.header);

/**
 * Table — Figma "Table" (node 8483:25068). A layout container that stacks an
 * optional toolbar over a real `<table>`: header-band rows go in `<thead>`,
 * body rows in `<tbody>`, so screen-reader table navigation works. The cells
 * are the `TableHeaderCell` / `TableCell` primitives; `Table` only
 * orchestrates geometry and semantics. `aria-label` / `aria-labelledby` /
 * `aria-describedby` name the `<table>` itself (not the outer wrapper).
 */
export const Table = forwardRef<HTMLDivElement, TableProps>(
  (
    {
      toolbar,
      children,
      mobileLayout = 'scroll',
      className,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      ...rest
    },
    ref,
  ) => {
    const rows = flattenRows(children);
    const headRows = rows.filter(isHeaderRow);
    const bodyRows = rows.filter((row) => !isHeaderRow(row));

    return (
      <div
        ref={ref}
        className={clsx(styles.root, mobileLayout === 'cards' && styles.cards, className)}
        data-mobile-layout={mobileLayout}
        {...rest}
      >
        {toolbar}
        {/* Explicit roles: the table parts are re-displayed as flex boxes,
            which makes some engines (Safari) drop their implicit semantics.
            The `.scroll` wrapper is the horizontal scroll container
            on narrow viewports — `.root` no longer forces its own min-width.
            It is a named, focusable region so keyboard users can
            scroll it (WCAG 2.1.1); it borrows the table's name. */}
        <div
          className={styles.scroll}
          role="region"
          tabIndex={0}
          aria-label={ariaLabelledby ? undefined : (ariaLabel ?? 'Table')}
          aria-labelledby={ariaLabelledby}
        >
          <table
            role="table"
            className={styles.grid}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
          >
            <TableContext.Provider value={true}>
              {headRows.length > 0 && (
                <thead role="rowgroup" className={clsx(styles.section, styles.head)}>
                  {headRows}
                </thead>
              )}
              {bodyRows.length > 0 && (
                <tbody role="rowgroup" className={clsx(styles.section, styles.body)}>
                  {bodyRows}
                </tbody>
              )}
            </TableContext.Provider>
          </table>
        </div>
      </div>
    );
  },
);

Table.displayName = 'Table';

export interface TableRowProps extends HTMLAttributes<HTMLElement> {
  /** Header band row — rounds + clips the top corners (Figma node 8481:3823). */
  header?: boolean;
  /** Row selection state, exposed as `data-selected` (visual only). Selected
   *  rows paint the brand-subtle surface (#EBF2FF); hover still stacks on top.
   *  `aria-selected` is not valid on a row of a static `role="table"`, so
   *  convey selection through the row's checkbox (its checked state). */
  selected?: boolean;
  children?: ReactNode;
}

/**
 * A single horizontal line of cells. Set `header` for the column-header band.
 * Renders a `<tr>` inside `<Table>`, a `role="row"` `<div>` elsewhere.
 * Body rows paint Figma's Hover overlay on pointer hover.
 */
export const TableRow = forwardRef<HTMLElement, TableRowProps>(
  ({ header = false, selected, className, children, ...rest }, ref) => {
    const inTable = useInTable();
    const Tag = inTable ? 'tr' : 'div';
    return (
      <Tag
        ref={ref as never}
        role="row"
        data-selected={selected || undefined}
        className={clsx(styles.row, header && styles.headerRow, className)}
        {...rest}
      >
        <TableRowContext.Provider value={inTable}>{children}</TableRowContext.Provider>
      </Tag>
    );
  },
);

TableRow.displayName = 'TableRow';
