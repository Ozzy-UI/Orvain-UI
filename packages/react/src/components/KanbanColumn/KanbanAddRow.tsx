import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconAccordionPlus } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/KanbanColumn/KanbanColumn.module.css';

export interface KanbanAddRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** The words: "Add task". Give a fuller `aria-label` ("Add task in Review") where the column is not clear from the words. */
  label: string;
  /** The column's id for the shared drag and draft code (`data-tb-addrow`). */
  columnId?: string | undefined;
  /** `start` (default) or `center`. */
  align?: 'start' | 'center' | undefined;
}

/** KanbanAddRow: the quiet full-width "Add" row under a Kanban Column's cards (a tertiary Flat Button with a plus). */
export const KanbanAddRow = forwardRef<HTMLButtonElement, KanbanAddRowProps>(function KanbanAddRow(
  { label, columnId, align = 'start', className, ...rest },
  ref,
) {
  return (
    <FlatButton
      ref={ref}
      variant="tertiary"
      intent="neutral"
      size="xs"
      leftIcon={false}
      rightIcon={false}
      swapLeftIcon={<IconBase icon={iconAccordionPlus} size={16} strokeWidth={1.6} />}
      className={clsx(styles.addRow, align === 'center' && styles.addRowCenter, className)}
      {...(columnId !== undefined ? { 'data-tb-addrow': columnId } : {})}
      {...rest}
    >
      {label}
    </FlatButton>
  );
});
