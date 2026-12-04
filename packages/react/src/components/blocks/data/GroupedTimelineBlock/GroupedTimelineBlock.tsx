import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { FileTypeIcon, type FileTypeIconType } from '../../../FileTypeIcon';
import { IconBase } from '../../../Icon/IconBase';
import { iconTimelineCheck, iconTimelineSearch } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/data/GroupedTimelineBlock/GroupedTimelineBlock.module.css';

/* The logo slot holds an outline standing in for the glyph Figma fills, so it
   draws 0.25px heavier than the default line (on the 24-unit grid: 1.875 =
   1.25px at 16px, 1.75 = 1.75px at 24px). */
const LOGO_STROKE_16 = 1.875;
const LOGO_STROKE_24 = 1.75;

/** Figma "Content" axis. */
export type GroupedTimelineBlockContent = 'tooltip' | 'card' | 'list' | 'caption';
/** A piece of quoted text; `{ mention }` renders a brand-blue @mention. */
export type TimelineQuotePart = string | { mention: string };

export interface GroupedTimelineBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "Content". Default `tooltip`. */
  content?: GroupedTimelineBlockContent;
  /** Figma "Visible Container" (tooltip and card): a bordered bubble with a tail
   *  (tooltip) or 20px padding (card). Default false. */
  container?: boolean;
  /** Primary label (Figma "Primary Label"). */
  label?: ReactNode;
  /** Secondary label next to it (Figma "Sub-Label"). */
  subLabel?: ReactNode;
  /** Replaces the label row (e.g. a sentence of TimelineMessageLabel items). */
  labels?: ReactNode;
  /** File layer text (tooltip / list). The file layer shows when this is set. */
  fileLabel?: ReactNode;
  /** Green checkmark before the file icon (Figma "Checkmark"). Default true. */
  checked?: boolean;
  /** File type icon (Figma "File Type Icon"). Default `PDF`; `null` hides it. */
  fileType?: FileTypeIconType | null;
  /** Logo glyph after the file icon (Figma "Logos"). None by default. */
  logo?: IconSource;
  /** Body text. */
  description?: ReactNode;
  /** Quote box (Figma "Tagged Label", content `caption`). */
  quote?: TimelineQuotePart[];
  /** Tooltip: label of the blue button; card: accessible name of the search action.
   *  The action renders when this is set. */
  actionLabel?: string;
  onAction?: MouseEventHandler<HTMLButtonElement>;
}

/** Figma "Content Block for v2 Timeline" (7243:2396 and 7237:3692). */
export const GroupedTimelineBlock = forwardRef<HTMLDivElement, GroupedTimelineBlockProps>(
  (
    {
      content = 'tooltip',
      container = false,
      label,
      subLabel,
      labels,
      fileLabel,
      checked = true,
      fileType = 'PDF',
      logo,
      description,
      quote,
      actionLabel,
      onAction,
      className,
      ...rest
    },
    ref,
  ) => {
    const big = content === 'list';
    const fileBits = (
      <>
        {checked ? <IconBase icon={iconTimelineCheck} size={big ? 20 : 16} className={styles.check} color="var(--orvain-color-success-border-focused)" aria-hidden="true" /> : null}
        {fileType ? <FileTypeIcon type={fileType} size={big ? 24 : 18} className={styles.fileIcon} /> : null}
        {logo ? <IconBase icon={logo} size={big ? 24 : 16} strokeWidth={big ? LOGO_STROKE_24 : LOGO_STROKE_16} aria-hidden="true" /> : null}
      </>
    );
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
    if (content === 'card') {
      body = (
        <>
          <div className={styles.header}>
            <div className={styles.labels}>
              {fileBits}
              {labelRow}
            </div>
            {actionLabel ? (
              <IconButton
                look="tertiary"
                intent="brand"
                size="2xs"
                aria-label={actionLabel}
                className={styles.iconButton}
                onClick={onAction}
              >
                <IconBase icon={iconTimelineSearch} size={24} />
              </IconButton>
            ) : null}
          </div>
          {descriptionNode}
        </>
      );
    } else if (content === 'list') {
      body = (
        <>
          <div className={styles.fileLayer}>
            {fileBits}
            <span className={styles.fileLabel}>{fileLabel ?? label}</span>
          </div>
          {descriptionNode}
        </>
      );
    } else if (content === 'caption') {
      body = (
        <>
          {hasLabels ? <div className={styles.labels}>{labelRow}</div> : null}
          {descriptionNode}
          {quote?.length ? (
            <blockquote className={styles.quote}>
              <Text size={14} weight="medium" tone="secondary" leading={1.4} className={styles.quoteText}>
                {quote.map((part, i) =>
                  typeof part === 'string' ? (
                    part
                  ) : (
                    <span key={i} className={styles.mention}>{part.mention}</span>
                  ),
                )}
              </Text>
            </blockquote>
          ) : null}
        </>
      );
    } else {
      body = (
        <div className={styles.bubble}>
          <div className={styles.header}>
            <div className={styles.labels}>{labelRow}</div>
            {actionLabel ? (
              <FlatButton
                depth="raised"
                className={styles.button!}
                variant="primary"
                intent="brand"
                size="xs"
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
              {fileBits}
              <span className={styles.fileLabel}>{fileLabel}</span>
            </div>
          ) : null}
          {descriptionNode}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={clsx(styles.root, styles[content], container && styles.container, className)}
        {...rest}
      >
        {body}
      </div>
    );
  },
);
GroupedTimelineBlock.displayName = 'GroupedTimelineBlock';
