import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { KbdShortcutGroup, type KbdShortcutGroupItem } from '../KbdShortcutGroup';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Hints on the left ("↑ ↓ Navigate", "↵ Open"). */
  hints?: readonly KbdShortcutGroupItem[];
  /** Hints pushed to the right ("esc Close"). */
  endHints?: readonly KbdShortcutGroupItem[];
}

/** The footer strip of keyboard hints over a hairline (KbdShortcutGroup xs, quiet). Hidden from screen readers by default. */
export const CommandMenuFooter = forwardRef<HTMLDivElement, CommandMenuFooterProps>(
  ({ hints = [], endHints = [], className, children, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.footer, className)} aria-hidden="true" {...rest}>
      {hints.length ? <KbdShortcutGroup className={styles.hints} size="xs" quiet items={[...hints]} /> : null}
      {children}
      {endHints.length ? (
        <>
          <span className={styles.footerSpacer} />
          <KbdShortcutGroup className={styles.hints} size="xs" quiet items={[...endHints]} />
        </>
      ) : null}
    </div>
  ),
);
CommandMenuFooter.displayName = 'CommandMenuFooter';
