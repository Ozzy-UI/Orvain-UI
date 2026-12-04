import { type CSSProperties, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
export interface GroupCardProps {
  width: number;
  label: string;
  className?: string | undefined;
  children: ReactNode;
}


/** The white card, `width` px at most. */
export function GroupCard({
  width,
  label,
  className,
  children,
}: GroupCardProps) {
  return (
    <section
      className={clsx(styles.shell, className)}
      style={{ '--g-w': `${width}px` } as CSSProperties}
      aria-label={label}
    >
      {children}
    </section>
  );
}
