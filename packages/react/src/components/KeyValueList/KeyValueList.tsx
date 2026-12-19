import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { KeyValueItem, KeyValueListContext } from './KeyValueItem';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

/**
 * How a pair is laid out.
 * - `stacked` (default): the label over the value; the pairs sit side by side and wrap, or
 *   fill a grid with `columns`.
 * - `inline`: one row per pair, the labels in one column (as wide as the longest label, at most
 *   40%, one line with an ellipsis and the full text on hover) and the values in the next, all
 *   starting at the same edge.
 * - `table`: one row per pair, the labels in one column and the values in the next, lined
 *   up across the rows (the label column is as wide as the widest label, or
 *   `--key-value-label-width`).
 */
export type KeyValueListLayout = 'stacked' | 'inline' | 'table';
/**
 * Text sizes (label / value, px).
 * - stacked: `sm` xs over sm, `md` xs over sm, `lg` xs over xl, `xl` a regular xs label over a
 *   semi-bold 2xl figure (tight tracking, tabular numerals).
 * - inline and table: label and value the same size, `sm` xs, `md` sm, `lg` sm; `xl` = `lg`.
 */
export type KeyValueListSize = 'sm' | 'md' | 'lg' | 'xl';
/** A grid of stacked cells: that many equal columns, or `auto` for one column per pair. */
export type KeyValueListColumns = 2 | 3 | 4 | 'auto';

export interface KeyValueListEntry {
  /** The label (the `<dt>`). */
  label: ReactNode;
  /** The value (the `<dd>`). */
  value: ReactNode;
  /** Glyph before the label. */
  icon?: IconSource | undefined;
  /** React key; defaults to the label when it is a string. */
  key?: string | undefined;
}

export interface KeyValueListProps extends HTMLAttributes<HTMLDListElement> {
  /** Default `stacked`. */
  layout?: KeyValueListLayout | undefined;
  /** Text sizes. Default `md`. */
  size?: KeyValueListSize | undefined;
  /** Shows the value above its label (a figure with a caption under it). Stacked layout only. */
  valueFirst?: boolean | undefined;
  /** Lays stacked pairs out in a grid of equal columns (`auto`: one column per pair). */
  columns?: KeyValueListColumns | undefined;
  /** Draws a Skeleton text line in place of every value and sets `aria-busy`. */
  loading?: boolean | undefined;
  /** What an empty value (null, undefined or '') shows. Default "—". */
  emptyValue?: ReactNode;
  /** Simple pairs; leave it out to write `KeyValueItem`s as children. */
  items?: readonly KeyValueListEntry[] | undefined;
  /** `KeyValueItem`s. */
  children?: ReactNode;
}

const COLUMNS = { 2: 'cols2', 3: 'cols3', 4: 'cols4', auto: 'colsAuto' } as const;

/**
 * KeyValueList — a description list (`<dl>`) of label / value pairs: facts under a card,
 * the lines of a bill, the details of a booking. Write the pairs as `KeyValueItem`s, or pass
 * simple ones in `items`.
 *
 * Every size and colour reads a `--key-value-*` property first, so a block can keep its own
 * type while it shares the list: `--key-value-label-size`, `-label-line-height`,
 * `-label-weight`, `-label-color`, `-label-tracking`, `--key-value-value-size`,
 * `-value-line-height`, `-value-weight`, `-value-color`, `-value-tracking`, `-value-numeric`
 * (`font-variant-numeric`), `--key-value-gap` (label to value), `--key-value-row-gap`,
 * `--key-value-column-gap`, `--key-value-label-width` (table), `--key-value-icon-gap` and
 * `--key-value-icon-color`.
 */
export const KeyValueList = forwardRef<HTMLDListElement, KeyValueListProps>(function KeyValueList(
  { layout = 'stacked', size = 'md', valueFirst = false, columns, loading = false, emptyValue = '—', items, className, children, ...rest },
  ref,
) {
  return (
    <dl
      ref={ref}
      className={clsx(
        styles.root,
        styles[layout],
        styles[size],
        valueFirst && styles.valueFirst,
        columns != null && styles[COLUMNS[columns]],
        className,
      )}
      aria-busy={loading || undefined}
      {...rest}
    >
      <KeyValueListContext.Provider value={{ loading, emptyValue, truncateLabels: layout === 'inline' }}>
        {items
          ? items.map((it, i) => (
              <KeyValueItem key={it.key ?? (typeof it.label === 'string' ? it.label : i)} label={it.label} icon={it.icon}>
                {it.value}
              </KeyValueItem>
            ))
          : children}
      </KeyValueListContext.Provider>
    </dl>
  );
});
