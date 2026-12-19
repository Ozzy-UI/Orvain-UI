import { forwardRef, type HTMLAttributes, type MouseEventHandler, type Ref } from 'react';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { iconCheck } from '@orvain/icons';
import { FileTypeIcon } from '../../../FileTypeIcon';
import { IconBase } from '../../../Icon/IconBase';
import { ListRow } from '../../../ListRow';
import { Text } from '../../../Text';
import { VisuallyHidden } from '../../../VisuallyHidden';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/AttachmentRow.module.css';

export interface AttachmentRowProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick' | 'children'> {
  /** File name. Its extension picks the file icon unless `fileType` is set. */
  name: string;
  /** Size, as it should read ("2.4 MB"). */
  size?: string | undefined;
  /** A format or extension for the file icon ("PDF"). */
  fileType?: string | undefined;
  /** A done tick after the name: it was sent or saved. */
  done?: boolean;
  /** Spoken for the tick. */
  doneLabel?: string;
  /** Renders a link. */
  href?: string | undefined;
  /** Renders a button. With neither `href` nor `onClick` the row is static. */
  onClick?: MouseEventHandler<HTMLElement>;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focus';
}

/** AttachmentRow — the Tone file tile, name, size (muted) and an optional done tick; a button or a link when it acts. */
export const AttachmentRow = forwardRef<HTMLElement, AttachmentRowProps>(
  ({ name, size, fileType, done = false, doneLabel, href, onClick, disabled = false, state: _state = 'default', className, ...rest }, ref) => {
    const t = useMessages(enCommon);
    const fileIcon = <FileTypeIcon className={styles.icon} type={fileType ?? name} size={32} />;
    const tick = done ? (
      <span className={styles.tick}>
        <IconBase icon={iconCheck} size={16} aria-hidden="true" />
        <VisuallyHidden>{doneLabel ?? t('common.done')}</VisuallyHidden>
      </span>
    ) : null;
    if (href || onClick) {
      return (
        <ListRow
          ref={ref}
          {...rest}
          look="plain"
          size="md"
          title={name}
          description={size}
          leading={fileIcon}
          trailing={tick}
          disabled={disabled}
          {...(href ? { href } : {})}
          {...(onClick ? { onClick } : {})}
          {...(className ? { className } : {})}
        />
      );
    }
    return (
      <div ref={ref as Ref<HTMLDivElement>} {...rest} className={clsx(styles.root, className)}>
        {fileIcon}
        <span className={styles.body}>
          <Text as="span" size={14} weight="semiBold" tone="inherit" leading={1.4} truncate fullTextOnHover>{name}</Text>
          {size != null ? <span className={styles.size}>{size}</span> : null}
        </span>
        {tick}
      </div>
    );
  },
);
AttachmentRow.displayName = 'AttachmentRow';
