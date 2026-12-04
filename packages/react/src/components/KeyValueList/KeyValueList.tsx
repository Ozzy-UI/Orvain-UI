import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { KeyValueItem } from './KeyValueItem';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

/**
 * How a pair is laid out.
 * - `stacked` (default): the label over the value; the pairs sit side by side and wrap, or
 *   fill a grid with `columns`.
 * - `inline`: one row per pair, the label at the start and the value at the end.
 * - `table`: one row per pair, the labels in one column and the values in the next, lined
 *   up across the rows (the label column is as wide as the widest label, or
 *   `--key-value-label-width`).
 */
export type KeyValueListLayout = 'stacked' | 'inline' | 'table';
/** `plain` (default): a regular label in the secondary colour. `eyebrow`: a small bold uppercase label with tracking. */
export type KeyValueListLabelStyle = 'plain' | 'eyebrow';
/**
 * Text sizes (label / value, px).
 * - stacked: `sm` 12/16 over 13.5/18, `md` 13/18 over 15/21, `lg` 13/18 over 20/24
 *   (an `eyebrow` label is 10.5/14, 11/14 at `lg`).
 * - inline and table: label and value the same size, `sm` 12.5/17, `md` 13.5/18, `lg` 14.5/20.
 */
export type KeyValueListSize = 'sm' | 'md' | 'lg';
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
  /** Label style. Default `plain`. */
  labelStyle?: KeyValueListLabelStyle | undefined;
  /** Text sizes. Default `md`. */
  size?: KeyValueListSize | undefined;
  /** Shows the value above its label (a figure with a caption under it). Stacked layout only. */
  valueFirst?: boolean | undefined;
  /** Lays stacked pairs out in a grid of equal columns (`auto`: one column per pair). */
  columns?: KeyValueListColumns | undefined;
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
  { layout = 'stacked', labelStyle = 'plain', size = 'md', valueFirst = false, columns, items, className, children, ...rest },
  ref,
) {
  return (
    <dl
      ref={ref}
      className={clsx(
        styles.root,
        styles[layout],
        styles[size],
        labelStyle === 'eyebrow' && styles.eyebrow,
        valueFirst && styles.valueFirst,
        columns != null && styles[COLUMNS[columns]],
        className,
      )}
      {...rest}
    >
      {items
        ? items.map((it, i) => (
            <KeyValueItem key={it.key ?? (typeof it.label === 'string' ? it.label : i)} label={it.label} icon={it.icon}>
              {it.value}
            </KeyValueItem>
          ))
        : children}
    </dl>
  );
});
