import { createContext, useContext } from 'react';

/**
 * Semantic-table plumbing. Cells render `<th>` / `<td>` only inside a native
 * `<tr>`, and fall back to ARIA-role `<div>`s when used standalone (docs
 * matrices, custom grids), where table elements would be invalid DOM nesting.
 */

/** True inside a native `<tr>` — cells render `<th>` / `<td>`. */
export const TableRowContext = createContext(false);

export const useInTableRow = () => useContext(TableRowContext);
