import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { CloseButton } from './CloseButton';
import styles from '@orvain/styles/internal/DialogHeader.module.css';

export interface DialogHeaderProps {
  /** Icon / lead slot before the text column (a status tile, a key icon). */
  lead?: ReactNode;
  /** Small muted line above the title (breadcrumb / status). */
  context?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Icon buttons shown just before the ×; they take the × box and glyph size. */
  actions?: ReactNode;
  /** Renders the × and runs this on press. Omit for no ×. */
  onClose?: (() => void) | undefined;
  titleId?: string;
  descId?: string;
  /** 'center': lead above a centred text column, × pinned to the corner. */
  align?: 'left' | 'center';
  /** Ruled variant, a hairline rule under the row: 'md' / 'sm' (Modal Header) or 'drawer' (Drawer Header). */
  ruled?: 'md' | 'sm' | 'drawer' | undefined;
  /** With ruled="drawer": top-align the lead and actions (title + description). */
  top?: boolean;
  /** Class for the × (the owner positions it). */
  closeClassName?: string;
}

/** The one header of Modal and Drawer (internal). */
export function DialogHeader({
  lead,
  context,
  title,
  description,
  actions,
  onClose,
  titleId,
  descId,
  align = 'left',
  ruled,
  top = false,
  closeClassName,
}: DialogHeaderProps) {
  const close = onClose ? (
    <CloseButton
      className={clsx(styles.closeBtn, closeClassName)}
      size={ruled ? '2xs' : 'xs'}
      glyph={16}
      onClick={onClose}
      data-dialog-close=""
    />
  ) : null;
  return (
    <header
      className={styles.header}
      data-part="header"
      data-align={align === 'center' ? 'center' : undefined}
      data-ruled={ruled}
      data-top={top ? '' : undefined}
      data-lead={lead ? '' : undefined}
    >
      {lead}
      <div className={styles.text}>
        {context ? <p className={styles.context}>{context}</p> : null}
        {title ? <h2 id={titleId} className={styles.title} data-part="title">{title}</h2> : null}
        {description ? <p id={descId} className={styles.desc} data-part="description">{description}</p> : null}
      </div>
      {actions ? (
        <div className={styles.actions}>
          {actions}
          {close}
        </div>
      ) : close}
    </header>
  );
}
