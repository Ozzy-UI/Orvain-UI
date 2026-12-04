import { forwardRef, type ReactNode } from 'react';
import { iconCheck } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

export interface ConfirmViewProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

/** The form's confirmation: a green tick square, a title that takes focus and a line saying where the copy went. */
export const ConfirmView = forwardRef<HTMLHeadingElement, ConfirmViewProps>(function ConfirmView({ title, children, action }, ref) {
  return (
    <div className={styles.ok}>
      <div className={styles.okHead}>
        <span className={styles.okSq} aria-hidden="true">
          <IconBase icon={iconCheck} size={18} strokeWidth={2.2} />
        </span>
        <div className={styles.okText}>
          <h4 ref={ref} tabIndex={-1}>
            {title}
          </h4>
          <p>{children}</p>
        </div>
      </div>
      {action}
    </div>
  );
});
