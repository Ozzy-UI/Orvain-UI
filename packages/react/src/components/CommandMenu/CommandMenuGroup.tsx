import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** The id of the group label (labels the group). */
  labelId: string;
  /** The small uppercase group label. */
  label: ReactNode;
  /** Class of the label. */
  labelClassName?: string | undefined;
}

/** One labelled group of options (`role="group"`). */
export const CommandMenuGroup = forwardRef<HTMLDivElement, CommandMenuGroupProps>(
  ({ labelId, label, labelClassName, className, children, ...rest }, ref) => (
    <div ref={ref} role="group" aria-labelledby={labelId} className={clsx(styles.group, className)} {...rest}>
      <p className={clsx(styles.groupLabel, labelClassName)} id={labelId}>
        {label}
      </p>
      {children}
    </div>
  ),
);
CommandMenuGroup.displayName = 'CommandMenuGroup';
