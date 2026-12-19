import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { FileTypeIcon, type FileTypeIconType } from '../../../FileTypeIcon';
import { IconBase } from '../../../Icon/IconBase';
import { iconTimelineCheck } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { QuoteBlock } from '../TimelineParts';
import { TimelineState } from '../TimelineParts/TimelineState';
import styles from '@orvain/styles/components/blocks/data/GroupedTimelineBlock/GroupedTimelineBlock.module.css';

/** `tooltip`: a plain title (with a sub-label, an action, a file line and body text). `caption`: a sentence of labels, body text and a quote. */
export type GroupedTimelineBlockContent = 'tooltip' | 'caption';
/** A piece of quoted text; `{ mention }` renders an @mention chip. */
export type TimelineQuotePart = string | { mention: string };

export interface GroupedTimelineBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Default `tooltip`. */
  content?: GroupedTimelineBlockContent;
  /** Primary label. */
  label?: ReactNode;
  /** Secondary label next to it. */
  subLabel?: ReactNode;
  /** Replaces the label row (e.g. a sentence of TimelineMessageLabel items). */
  labels?: ReactNode;
  /** File line text (tooltip). The file line shows when this is set. */
  fileLabel?: ReactNode;
  /** Green tick before the file icon. Default true. */
  checked?: boolean;
  /** File type icon. Default `PDF`; `null` hides it. */
  fileType?: FileTypeIconType | null;
  /** Body text. */
  description?: ReactNode;
  /** Quote under the labels (content `caption`): a QuoteBlock. */
  quote?: TimelineQuotePart[];
  /** Label of the action button (tooltip). The button renders when this is set. */
  actionLabel?: string;
  onAction?: MouseEventHandler<HTMLButtonElement>;
  /** Shows the shared loading, empty or could-not-load box in place of the row. */
  state?: 'loading' | 'empty' | 'error';
  /** The grey Retry pill shows in the `error` state; default: when `onRetry` is set. */
  retry?: boolean;
  /** Retry was pressed in the `error` state. */
  onRetry?: () => void;
}

/** The content of one grouped-timeline row. It is plain text next to the node, with no bubble, and sits on the shared parts (FlatButton, QuoteBlock). */
const GroupedTimelineRow = forwardRef<HTMLDivElement, Omit<GroupedTimelineBlockProps, 'state' | 'onRetry' | 'retry'>>(
  (
    {
      content = 'tooltip',
      label,
      subLabel,
      labels,
      fileLabel,
      checked = true,
      fileType = 'PDF',
      description,
      quote,
      actionLabel,
      onAction,
      className,
      ...rest
    },
    ref,
  ) => {
    const labelRow =
      labels ?? (
        <>
          {label != null ? <span className={styles.label}>{label}</span> : null}
          {subLabel != null ? <span className={styles.subLabel}>{subLabel}</span> : null}
        </>
      );
    const hasLabels = labels != null || label != null || subLabel != null;
    const descriptionNode = description != null ? <p className={styles.description}>{description}</p> : null;

    let body: ReactNode;
    if (content === 'caption') {
      body = (
        <>
          {hasLabels ? <div className={styles.labels}>{labelRow}</div> : null}
          {descriptionNode}
          {quote?.length ? <QuoteBlock parts={quote} /> : null}
        </>
      );
    } else {
      body = (
        <>
          <div className={styles.header}>
            <div className={styles.labels}>{labelRow}</div>
            {actionLabel ? (
              <FlatButton
                pill
                variant="secondary"
                intent="neutral"
                size="sm"
                leftIcon={false}
                rightIcon={false}
                {...(onAction ? { onClick: onAction } : {})}
              >
                {actionLabel}
              </FlatButton>
            ) : null}
          </div>
          {fileLabel != null ? (
            <div className={styles.fileLayer}>
              {checked ? <IconBase icon={iconTimelineCheck} size={16} className={styles.check} aria-hidden="true" /> : null}
              {fileType ? <FileTypeIcon type={fileType} size={18} className={styles.fileIcon} /> : null}
              <span className={styles.fileLabel}>{fileLabel}</span>
            </div>
          ) : null}
          {descriptionNode}
        </>
      );
    }

    return (
      <div ref={ref} className={clsx(styles.root, content === 'caption' && styles.caption, className)} {...rest}>
        {body}
      </div>
    );
  },
);
GroupedTimelineRow.displayName = 'GroupedTimelineRow';

export const GroupedTimelineBlock = forwardRef<HTMLDivElement, GroupedTimelineBlockProps>(({ state, retry, onRetry, className, ...rest }, ref) =>
  state ? <TimelineState state={state} retry={retry} onRetry={onRetry} className={className} /> : <GroupedTimelineRow ref={ref} className={className} {...rest} />,
);
GroupedTimelineBlock.displayName = 'GroupedTimelineBlock';
