import type { VNodeChild } from 'vue';
import type { IconSource } from '@orvain/icons';

/** One entry of a table's menu (the row ⋮ menu or the Sort by menu). Internal to the table blocks. */
export interface TableMenuItem {
  key: string;
  label: string;
  icon?: IconSource;
  /** A radio-style item that shows the current choice (the Sort by menu). */
  checked?: boolean;
  danger?: boolean;
  /** A hairline between groups instead of an item. */
  separator?: boolean;
}

export type TableSortKey = string;

/** What the column header and the cell of one column are made of. */
export interface TableColumn<T> {
  key: string;
  /** The header text; empty for the actions column. */
  label: string;
  /** The name a screen reader hears on the actions header. */
  srLabel?: string;
  /** The column is passive: it leaves the table first as the card narrows. */
  passive?: boolean;
  /** The header is a sort button. */
  sortable?: boolean;
  /** Right-aligned content. */
  end?: boolean;
  /** The first column: it names the row. */
  lead?: boolean;
  /** The actions column. */
  actions?: boolean;
  cell: (row: T) => VNodeChild;
}
