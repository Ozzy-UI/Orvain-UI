import { inject, type InjectionKey } from 'vue';

/**
 * Semantic-table plumbing. `Table` renders a real `<table>`; rows and cells
 * render `<tr>` / `<th>` / `<td>` only when they sit inside it, and fall back
 * to ARIA-role `<div>`s when used standalone (docs matrices, custom grids),
 * where table elements would be invalid DOM nesting.
 */

/** True inside a `<Table>` — `TableRow` renders a `<tr>`. */
export const TABLE_KEY: InjectionKey<boolean> = Symbol('orvain-table');

/** True inside a native `<tr>` — cells render `<th>` / `<td>`. */
export const TABLE_ROW_KEY: InjectionKey<boolean> = Symbol('orvain-table-row');

export const useInTable = () => inject(TABLE_KEY, false);
export const useInTableRow = () => inject(TABLE_ROW_KEY, false);
