import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { enDataTimeline } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/LoadMoreRow.module.css';

export interface LoadMoreRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onClick'> {
  /** How many entries are still hidden: the label reads "Show 4 more". Without it the label is "Load more". */
  count?: number | undefined;
  /** Replaces the label. */
  label?: string | undefined;
  /** Loading: the button shows its spinner and ignores clicks. */
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

/** The "Show N more" / "Load more" row at the end of a timeline: one secondary pill button (FlatButton). */
export const LoadMoreRow = forwardRef<HTMLDivElement, LoadMoreRowProps>(
  ({ count, label, loading = false, disabled = false, onClick, className, ...rest }, ref) => {
    const t = useMessages(enDataTimeline);
    const text = label ?? (count != null ? t('data.timeline.showMore', { count }) : t('data.timeline.loadMore'));
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <FlatButton
          pill
          variant="secondary"
          intent="neutral"
          size="sm"
          leftIcon={false}
          rightIcon={false}
          loading={loading}
          disabled={disabled}
          {...(onClick ? { onClick } : {})}
        >
          {text}
        </FlatButton>
      </div>
    );
  },
);
LoadMoreRow.displayName = 'LoadMoreRow';
