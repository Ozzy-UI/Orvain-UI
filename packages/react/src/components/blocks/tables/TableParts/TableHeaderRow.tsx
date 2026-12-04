import { clsx } from 'clsx';

import { enDataTables, tableAriaSort, type TableSort } from '@orvain/utils';

import { TableSortHeader } from '../../../TableSortHeader';
import { useMessages } from '../../../../internal/useMessages';
import { TableCheck } from './TableCheck';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface HeaderCol {
  key: string;
  label: string;
  sort?: boolean;
  passive?: boolean;
  act?: boolean;
  /** Align the header (and its sort arrow) to the end of the cell, for numbers and the like. */
  end?: boolean;
  /** The key that `onSort` and `aria-sort` use when it differs from `key`. */
  sortKey?: string;
  /** Your own class on the cell. */
  className?: string;
}

export interface TableHeaderRowProps {
  cols: HeaderCol[];
  sort: TableSort | null;
  onSort: (key: string, label: string) => void;
  /** The select-all box's state; not needed with `check={false}`. */
  tri?: boolean | 'mixed';
  onToggleAll?: () => void;
  /** The select-all column. Default `true`; `false` leaves it out for a table without selection. */
  check?: boolean;
  /** The select-all box's accessible name. Default "Select all shown rows". */
  selectAllLabel?: string;
  /** The select-all box and the sort buttons stay in the tab order (a table that is not a roving grid). */
  tabbable?: boolean;
  /** Your own class on the select-all box. */
  checkClassName?: string;
  /** Your own class on the row. */
  className?: string;
}

/** The grid's header row: a select-all box and one (sortable) header per column. Internal to the table blocks. */
export function TableHeaderRow({ cols, sort, onSort, tri = false, onToggleAll, check = true, selectAllLabel, tabbable = false, checkClassName, className }: TableHeaderRowProps) {
  const tr = useMessages(enDataTables);
  return (
    <div className={clsx(parts.gr, parts.grHead, className)} role="row" data-row="__hd">
      {check ? (
        <div className={clsx(parts.c, parts.cCb)} role="columnheader">
          <TableCheck checked={tri} label={selectAllLabel ?? tr('data.tables.selectAllShownRows')} onToggle={() => onToggleAll?.()} {...(checkClassName ? { className: checkClassName } : {})} {...(tabbable ? { stop: false, tabIndex: 0 } : {})} />
        </div>
      ) : null}
      {cols.map((c) => (
        <div key={c.key} className={clsx(parts.c, c.passive && parts.passive, c.act && parts.act, c.end && parts.cEnd, c.className)} role="columnheader" aria-sort={c.sort ? tableAriaSort(sort, c.sortKey ?? c.key) : undefined}>
          {c.sort ? (
            <TableSortHeader bare label={c.label} sort={sort?.key === (c.sortKey ?? c.key) ? (sort.dir === 'desc' ? 'descending' : 'ascending') : 'none'} align={c.end ? 'end' : 'start'} data-sort={c.sortKey ?? c.key} {...(tabbable ? {} : { 'data-stop': '', tabIndex: -1 })} onSort={() => onSort(c.sortKey ?? c.key, c.label)} />
          ) : c.label ? (
            <span className={parts.hl}>{c.label}</span>
          ) : (
            <VisuallyHidden>{tr('data.tables.actions')}</VisuallyHidden>
          )}
        </div>
      ))}
    </div>
  );
}
