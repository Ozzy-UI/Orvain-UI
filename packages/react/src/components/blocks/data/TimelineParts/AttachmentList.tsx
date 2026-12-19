import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { AttachmentRow } from './AttachmentRow';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/AttachmentRow.module.css';

export interface AttachmentItem {
  id?: string;
  name: string;
  size?: string;
  fileType?: string;
  done?: boolean;
  href?: string;
  disabled?: boolean;
}

export interface AttachmentListProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children'> {
  items: AttachmentItem[];
  /** Makes the rows buttons (a row with an `href` stays a link). */
  onOpen?: (item: AttachmentItem, index: number) => void;
}

/** AttachmentList — a list of AttachmentRows kept apart by a gap, no lines. */
export const AttachmentList = forwardRef<HTMLUListElement, AttachmentListProps>(
  ({ items, onOpen, className, ...rest }, ref) => (
    <ul ref={ref} {...rest} className={clsx(styles.list, className)}>
      {items.map((item, i) => (
        <li key={item.id ?? `${item.name}-${i}`}>
          <AttachmentRow
            name={item.name}
            size={item.size}
            fileType={item.fileType}
            done={item.done ?? false}
            href={item.href}
            disabled={item.disabled ?? false}
            {...(onOpen && !item.href ? { onClick: () => onOpen(item, i) } : {})}
          />
        </li>
      ))}
    </ul>
  ),
);
AttachmentList.displayName = 'AttachmentList';
