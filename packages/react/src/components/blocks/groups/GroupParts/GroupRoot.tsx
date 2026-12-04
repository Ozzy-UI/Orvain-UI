import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import dd from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
export interface GroupRootProps {
  className?: string | undefined;
  children: ReactNode;
}


/** The block's root: the dropdown blocks' size container and colour aliases, no minimum height. */
export function GroupRoot({
  className,
  children,
}: GroupRootProps) {
  return <div className={clsx(dd.root, styles.root, className)}>{children}</div>;
}
