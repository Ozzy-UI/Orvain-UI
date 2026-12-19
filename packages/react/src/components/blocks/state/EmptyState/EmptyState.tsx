import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IllustrationName } from '@orvain/assets';
import { Illustration } from '../../../Illustration';
import styles from '@orvain/styles/components/blocks/state/EmptyState/EmptyState.module.css';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Custom leading visual (an AiMark, a few faces), drawn bare. Wins over `illustration`. */
  icon?: ReactNode;
  /**
   * Empty-state illustration shown when no `icon` is given. Each block
   * has its matching artwork by default (here `orders-filled-floor`); pass
   * another registry key to swap it, or `false` for none. Loaded lazily.
   */
  illustration?: IllustrationName | false;
  /** Title heading. */
  title: ReactNode;
  /** Supporting description. */
  description?: ReactNode;
  /** CTA row — typically one or two Buttons. */
  actions?: ReactNode;
  /** Optional secondary footer (e.g. "Learn more →"). */
  footer?: ReactNode;
  /** Compact layout for use inside a Card/section. */
  compact?: boolean;
  /** For the empty result of a list inside a menu or listbox: a tight column at
   *  menu sizes under the compact illustration, the title as bold text rather
   *  than a heading. `icon` swaps the picture for a small visual (a few faces). */
  inline?: boolean;
  /** For the empty result of a filtered list: one centred sentence with the
   *  way out inline, under the compact illustration. `title` is the whole
   *  sentence (a `<b>` in it takes the primary ink). `hidden` hides it. */
  line?: boolean;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      icon,
      illustration = 'orders-filled-floor',
      title,
      description,
      actions,
      footer,
      compact = false,
      inline = false,
      line = false,
      className,
      ...rest
    },
    ref,
  ) => {
    // `line` is one sentence under a compact picture: no description, actions or footer.
    const visual = icon ?? (illustration ? <Illustration name={illustration} /> : null);
    const Title = inline || line ? 'p' : 'h3';
    return (
    <div
      ref={ref}
      className={clsx(styles.root, compact && styles.compact, inline && styles.inline, line && styles.line, className)}
      {...rest}
    >
      {visual ? <div className={styles.icon}>{visual}</div> : null}
      <div className={styles.copy}>
        <Title className={styles.title}>{title}</Title>
        {description && !line ? <p className={styles.desc}>{description}</p> : null}
      </div>
      {actions && !line ? <div className={styles.actions}>{actions}</div> : null}
      {footer && !line ? <div className={styles.footer}>{footer}</div> : null}
    </div>
    );
  },
);
EmptyState.displayName = 'EmptyState';
