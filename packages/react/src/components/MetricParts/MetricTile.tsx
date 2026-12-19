import { forwardRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import type { IconDefinition } from '@orvain/icons';
import { IconTile } from '../IconTile';
import { Text } from '../Text';
import { MetricShell } from './MetricShell';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricTileProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** What is measured, in sentence case. */
  title: string;
  /** Icon before the title. */
  icon?: IconDefinition | undefined;
  /** The figure (a `MetricValue`). */
  value: ReactNode;
  /** What it compares with (a `MetricComparison`). */
  comparison?: ReactNode;
  /** A small chart under the figure. */
  chart?: ReactNode;
  /** `true` (default): a slim `MetricShell`. `false`: no frame, a hairline between neighbours (the figure strip look). */
  framed?: boolean;
  /** Heading level of a framed tile's title (default 3). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** One KPI of a row: title, figure, comparison and an optional chart, in a slim card or bare. */
export const MetricTile = forwardRef<HTMLElement, MetricTileProps>(
  ({ title, icon, value, comparison, chart, framed = true, headingLevel, className, ...rest }, ref) => {
    if (framed) {
      return (
        <MetricShell ref={ref} slim title={title} icon={icon} {...(headingLevel ? { headingLevel } : {})} className={className} {...rest}>
          {value}
          {comparison}
          {chart ? <div className={styles.tileChart}>{chart}</div> : null}
        </MetricShell>
      );
    }
    return (
      <div ref={ref as Ref<HTMLDivElement>} role="group" aria-label={title} className={clsx(styles.tile, styles.tileBare, className)} {...(rest as HTMLAttributes<HTMLDivElement>)}>
        <span className={styles.tileLabel}>
          {icon ? <IconTile icon={icon} appearance="soft" size={24} iconSize={16} intent="brand" /> : null}
          <Text as="span" size={12} tone="mutedOnFill" truncate>{title}</Text>
        </span>
        {value}
        {comparison}
        {chart ? <div className={styles.tileChart}>{chart}</div> : null}
      </div>
    );
  },
);
MetricTile.displayName = 'MetricTile';
