import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconChevronDown } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/Pagination/Pagination.module.css';

/** `cell` (default): a page cell on the quiet tint. `field`: a field box. `capsule`: the round label inside a pill pager. */
export type PaginationJumpCellLook = 'cell' | 'field' | 'capsule';

export interface PaginationJumpCellProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Default `cell`. */
  look?: PaginationJumpCellLook | undefined;
  /** Draw the chevron after the content (default true). It turns over while `aria-expanded` is true. */
  chevron?: boolean | undefined;
}

/**
 * PaginationJumpCell — the pager's "jump" cell: a button that shows a value (the page, the rows per page)
 * and opens a list to pick another. It only draws the trigger; the owner supplies the list and the
 * combobox attributes (`role`, `aria-expanded`, `aria-controls`).
 */
export const PaginationJumpCell = forwardRef<HTMLButtonElement, PaginationJumpCellProps>(function PaginationJumpCell(
  { look = 'cell', chevron = true, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={clsx(look === 'field' ? styles.plainFld : styles.plainItem, styles.plainJump, look === 'field' && styles.plainJumpField, look === 'capsule' && styles.plainJumpCapsule, className)}
      {...rest}
    >
      {children}
      {chevron ? <IconBase icon={iconChevronDown} className={clsx(styles.plainIcon, styles.plainJumpIcon)} /> : null}
    </button>
  );
});
PaginationJumpCell.displayName = 'PaginationJumpCell';
