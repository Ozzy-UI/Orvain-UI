import { createContext, useContext } from 'react';

/**
 * Semantic-table plumbing. `Table` renders a real `<table>`; rows and cells
 * render `<tr>` / `<th>` / `<td>` only when they sit inside it, and fall back
 * to ARIA-role `<div>`s when used standalone (docs matrices, custom grids),
 * where table elements would be invalid DOM nesting.
 */

/** True inside a `<Table>` — `TableRow` renders a `<tr>`. */
export const TableContext = createContext(false);

/** True inside a native `<tr>` — cells render `<th>` / `<td>`. */
export const TableRowContext = createContext(false);

export const useInTable = () => useContext(TableContext);
export const useInTableRow = () => useContext(TableRowContext);
