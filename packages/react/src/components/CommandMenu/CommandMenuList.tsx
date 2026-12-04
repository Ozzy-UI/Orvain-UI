import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuListProps extends HTMLAttributes<HTMLDivElement> {
  /** The listbox id (the search field's `aria-controls`). */
  id: string;
}

/** The listbox: a scrolling column of groups (max 460px). */
export const CommandMenuList = forwardRef<HTMLDivElement, CommandMenuListProps>(
  ({ className, children, ...rest }, ref) => (
    <div ref={ref} role="listbox" className={clsx(styles.list, className)} {...rest}>
      {children}
    </div>
  ),
);
CommandMenuList.displayName = 'CommandMenuList';
