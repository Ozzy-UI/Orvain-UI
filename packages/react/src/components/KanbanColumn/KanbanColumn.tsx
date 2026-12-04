import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Text } from '../Text';
import type { KanbanCardRadius } from '../KanbanCard';
import styles from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';

/**
 * KanbanColumn: one column of a board. A header (glyph, title, count, actions), an optional line
 * under it, the list of Kanban Cards with a one-line empty state, and a footer (the add row, or a
 * draft card). It also draws the drop placeholder and the tint while a card is dragged over it.
 * Used by the Task board and the Deal board.
 */
/** `plain`: no fill (the board's frame shows). `filled`: a soft grey fill. `outlined`: the grey fill with a hairline. `divided`: no fill, a hairline between columns. */
export type KanbanColumnLook = 'plain' | 'filled' | 'outlined' | 'divided';

/** The class names the shared drag code (`attachTaskBoardDrag`) needs from the column. */
export const kanbanColumnDragClasses = {
  placeholder: styles.placeholder!,
  over: styles.over!,
  hot: styles.hot!,
} as const;

export interface KanbanColumnProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The column's id for the shared drag code (`data-tb-col` on the column, `data-tb-list` on the list). */
  columnId?: string | undefined;
  /** Default `plain`. */
  look?: KanbanColumnLook | undefined;
  /** The column's name. */
  title?: ReactNode | undefined;
  /** The id of the heading (the column is labelled by it). */
  titleId?: string | undefined;
  /** The heading's level. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | undefined;
  /** In front of the title: a status or stage glyph. */
  glyph?: ReactNode | undefined;
  /** After the title: how many cards (a Badge, a count pill). */
  count?: ReactNode | undefined;
  /** At the end of the header: the add button, a menu. */
  headerEnd?: ReactNode | undefined;
  /** A class for the header (a block can size it or hide parts of it on a phone). */
  headerClassName?: string | undefined;
  /** A line under the header: a total, a limit warning. */
  summary?: ReactNode | undefined;
  /** Above the list: a draft card at the top. */
  top?: ReactNode | undefined;
  /** The cards. */
  children?: ReactNode | undefined;
  /** The name of the list for screen readers. Default: `title` when it is text. */
  listLabel?: string | undefined;
  /** The column's status, written on the list as `data-status` (a block can colour by it). */
  status?: string | undefined;
  /** A class for the list. */
  listClassName?: string | undefined;
  /** The one line shown while the column has no cards. */
  empty?: ReactNode | undefined;
  /** A small button after the empty line ("Show all"). */
  emptyAction?: ReactNode | undefined;
  /** Under the list: the Kanban Add Row, or a draft card. */
  footer?: ReactNode | undefined;
  /** The corner of the cards in this column, so the drop placeholder matches. Default `lg`. */
  cardRadius?: KanbanCardRadius | undefined;
}

export const KanbanColumn = forwardRef<HTMLElement, KanbanColumnProps>(function KanbanColumn(
  {
    columnId,
    look = 'plain',
    title,
    titleId,
    headingLevel = 3,
    glyph,
    count,
    headerEnd,
    headerClassName,
    summary,
    top,
    children,
    listLabel,
    status,
    listClassName,
    empty,
    emptyAction,
    footer,
    cardRadius = 'lg',
    className,
    ...rest
  },
  ref,
) {
  const Heading = `h${headingLevel}` as 'h3';
  const has = (node: ReactNode) => node != null && node !== false;
  return (
    <section
      ref={ref}
      className={clsx(
        styles.column,
        look === 'filled' && styles.filled,
        look === 'outlined' && styles.outlined,
        look === 'divided' && styles.divided,
        cardRadius === 'lgPlus' && styles.radiusLgPlus,
        className,
      )}
      {...(columnId !== undefined ? { 'data-tb-col': columnId } : {})}
      aria-labelledby={titleId}
      {...rest}
    >
      <header className={clsx(styles.head, headerClassName)}>
        {glyph}
        <Heading id={titleId} className={styles.title}>
          {title}
        </Heading>
        {count}
        <span className={styles.spacer} />
        {headerEnd}
      </header>
      {summary}
      {top}
      <div
        className={clsx(styles.list, listClassName)}
        {...(columnId !== undefined ? { 'data-tb-list': columnId } : {})}
        data-status={status}
        role="list"
        aria-label={listLabel ?? (typeof title === 'string' ? title : undefined)}
      >
        {children}
        {has(empty) && (
          <div className={styles.empty}>
            <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric className={styles.emptyText}>
              {empty}
            </Text>
            {has(emptyAction) && <span className={styles.emptyAction}>{emptyAction}</span>}
          </div>
        )}
      </div>
      {footer}
    </section>
  );
});
