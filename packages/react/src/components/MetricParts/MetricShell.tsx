import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconDefinition } from '@orvain/icons';
import { IconTile, type IconTileIntent } from '../IconTile';
import type { MetricAccent } from './accent';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const ACCENT: Record<MetricAccent, string | undefined> = {
  blue: styles.accentBlue,
  purple: styles.accentPurple,
  orange: styles.accentOrange,
  green: styles.accentGreen,
  red: styles.accentRed,
};

/** The header icon is a soft round IconTile in the palette nearest the card's accent. */
const TILE_INTENT: Record<MetricAccent, IconTileIntent> = { blue: 'brand', purple: 'purple', orange: 'orange', green: 'success', red: 'error' };

export interface MetricShellProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** What is measured, in sentence case. Leave the period to the control. */
  title: string;
  /** Heading level of the title (default 3). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Icon before the title: a soft round IconTile in the card's accent. */
  icon?: IconDefinition | undefined;
  /** The card's one accent (default `blue`). */
  accent?: MetricAccent;
  /** The period control, right of the title (a `MetricPeriod`). */
  period?: ReactNode;
  /** The footer (a `MetricFooter`). */
  footer?: ReactNode;
  /** Tighter spacing, for cards that sit inside a sheet (gap 12). */
  slim?: boolean;
  /** Marks the card as loading (`aria-busy`). */
  busy?: boolean;
  /** Card contents, in order: value, comparison, slot, meta or legend. */
  children?: ReactNode;
}

/**
 * The frame every metric block sits in: radius 20, hairline, no shadow; a header
 * row (icon chip, title, period control), the body and an optional footer.
 */
export const MetricShell = forwardRef<HTMLElement, MetricShellProps>(
  ({ title, headingLevel = 3, icon, accent = 'blue', period, footer, slim, busy, className, children, ...rest }, ref) => {
    const Heading = `h${headingLevel}` as 'h3';
    return (
      <article ref={ref} className={clsx(styles.shell, ACCENT[accent], slim && styles.slim, className)} aria-busy={busy || undefined} {...rest}>
        <div className={styles.header}>
          <div className={styles.headerStart}>
            {icon ? <IconTile icon={icon} appearance="soft" size={24} iconSize={16} intent={TILE_INTENT[accent]} /> : null}
            <Heading className={styles.title}>{title}</Heading>
          </div>
          {period}
        </div>
        {children}
        {footer}
      </article>
    );
  },
);
MetricShell.displayName = 'MetricShell';
