import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconInfoCircle } from '@orvain/icons';
import { IconBase } from '../components/Icon/IconBase';
import styles from '@orvain/styles/internal/DialogFooter.module.css';

export interface DialogFooterProps {
  /** The action buttons (right-aligned). */
  actions?: ReactNode;
  /** Content pinned to the start (a "Don't show it again" checkbox, a toggle, a link). */
  start?: ReactNode;
  /** Short note with an info-circle glyph at the start (Figma Type=Information). */
  note?: ReactNode;
  /** 'fit' (buttons hug their label) or 'stretch' (they share the width). */
  layout?: 'fit' | 'stretch';
  /** The 1px top rule (Modal); Drawer has none. */
  rule?: boolean;
  /** On a phone, start content takes its own row above the actions (Modal). */
  stack?: boolean;
  /** 'status': the status dialog footer (auto height, hairline border, buttons left as passed). */
  look?: 'default' | 'status';
  /** In a Modal sheet: the status footer's phone paddings and full-width actions. */
  sheet?: boolean;
}

/** The one footer of Modal and Drawer (internal). */
export function DialogFooter({ actions, start, note, layout = 'fit', rule = false, stack = false, look = 'default', sheet = false }: DialogFooterProps) {
  const typed = !!(start || note);
  return (
    <footer
      className={clsx(
        styles.root,
        rule && styles.rule,
        typed && styles.typed,
        layout === 'stretch' && styles.stretch,
        stack && styles.stack,
        look === 'status' && styles.status,
      )}
      data-sheet={sheet ? '' : undefined}
      data-part="footer"
    >
      {typed ? (
        <div className={styles.start} data-part="footer-start">
          {note ? (
            <span className={styles.note}>
              <IconBase icon={iconInfoCircle} size={16} className={styles.noteIcon} />
              {note}
            </span>
          ) : null}
          {start}
        </div>
      ) : null}
      {actions ? <div className={styles.actions} data-part="footer-actions">{actions}</div> : null}
    </footer>
  );
}
