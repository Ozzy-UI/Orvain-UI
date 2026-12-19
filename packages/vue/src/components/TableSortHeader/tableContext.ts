import { inject, type InjectionKey } from 'vue';

/**
 * Semantic-table plumbing. Cells render `<th>` / `<td>` only inside a native
 * `<tr>`, and fall back to ARIA-role `<div>`s when used standalone (docs
 * matrices, custom grids), where table elements would be invalid DOM nesting.
 */

/** True inside a native `<tr>` — cells render `<th>` / `<td>`. */
export const TABLE_ROW_KEY: InjectionKey<boolean> = Symbol('orvain-table-row');

export const useInTableRow = () => inject(TABLE_ROW_KEY, false);
