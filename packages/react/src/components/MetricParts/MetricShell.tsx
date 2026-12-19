import { forwardRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import { titleWhenCut } from '@orvain/utils';
import type { IconDefinition } from '@orvain/icons';
import { Card } from '../Card';
import { IconTile, type IconTileIntent } from '../IconTile';
import type { MetricAccent } from './accent';
import { MetricFooter, type MetricFooterProps } from './MetricFooter';
import { MetricPeriod, type MetricPeriodProps } from './MetricPeriod';
import { MetricState } from './MetricState';
import type { ChartStateFamily } from '../Chart/ChartState';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

const ACCENT: Record<MetricAccent, string | undefined> = {
  blue: styles.accentBlue,
  purple: styles.accentPurple,
  orange: styles.accentOrange,
  green: styles.accentGreen,
  red: styles.accentRed,
};

/** The header icon is a soft round IconTile in the palette nearest the card's accent. */
const TILE_INTENT: Record<MetricAccent, IconTileIntent> = { blue: 'brand', purple: 'purple', orange: 'warning', green: 'success', red: 'error' };

/** The `periods` shorthand: `MetricPeriod` props, its listener (`onValueChange`) included. */
export type MetricShellPeriods = MetricPeriodProps;
/** The `footerProps` shorthand: `MetricFooter` props, its `onLinkClick` included. */
export type MetricShellFooter = MetricFooterProps;

export interface MetricShellProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** What is measured, in sentence case. Leave the period to the control. */
  title: string;
  /** Heading level of the title (default 3). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Icon before the title: a soft round IconTile in the card's accent. */
  icon?: IconDefinition | undefined;
  /** The card's accent, colour for meaning only (default `blue`). */
  accent?: MetricAccent;
  /** The period control, right of the title (a `MetricPeriod`). */
  period?: ReactNode;
  /** Shorthand for `period`: renders a `MetricPeriod` with these props. */
  periods?: MetricShellPeriods | undefined;
  /** The footer (a `MetricFooter`). */
  footer?: ReactNode;
  /** Shorthand for `footer`: renders a `MetricFooter` with these props. */
  footerProps?: MetricShellFooter | undefined;
  /** Tighter spacing, for cards that sit inside a sheet (gap 12). */
  slim?: boolean;
  /** Replaces the body with a loading, empty or error state (`aria-busy` while loading). */
  state?: 'loading' | 'empty' | 'error' | undefined;
  /** The loading skeleton's shape: `line` (default) for a card that holds a chart, `panel` for a card that holds a figure only. */
  stateFamily?: ChartStateFamily | undefined;
  /** State message (empty, error): what is wrong in plain words. */
  stateTitle?: string | undefined;
  /** State second line (empty, error). */
  stateDescription?: string | undefined;
  /** State action label (empty: the fix; error: default "Retry"). */
  stateActionLabel?: string | undefined;
  /** Called by the state's action button. */
  onStateAction?: (() => void) | undefined;
  /** Card contents, in order: key row, slot or legend. */
  children?: ReactNode;
}

/**
 * The frame every metric block sits in: the library Card (bordered, radius 16, no
 * shadow); a header row (icon chip, title, period control), the body and an optional
 * footer. `state` swaps the body for a loading, empty or error state.
 */
export const MetricShell = forwardRef<HTMLElement, MetricShellProps>(
  (
    { title, headingLevel = 3, icon, accent = 'blue', period, periods, footer, footerProps, slim, state, stateFamily, stateTitle, stateDescription, stateActionLabel, onStateAction, className, children, ...rest },
    ref,
  ) => {
    const Heading = `h${headingLevel}` as 'h3';
    return (
      <Card
        as="article"
        ref={ref as Ref<HTMLDivElement>}
        variant="bordered"
        radius="xl"
        padding="none"
        className={clsx(styles.shell, ACCENT[accent], slim && styles.slim, className)}
        aria-busy={state === 'loading' || undefined}
        {...(rest as HTMLAttributes<HTMLDivElement>)}
      >
        <div className={styles.header}>
          <div className={styles.headerStart}>
            {icon ? <IconTile icon={icon} appearance="soft" size={24} iconSize={16} intent={TILE_INTENT[accent]} /> : null}
            <Heading className={clsx(styles.title, state && styles.titleFull)} onPointerEnter={titleWhenCut}>{title}</Heading>
          </div>
          {period ?? (periods ? <MetricPeriod {...periods} /> : null)}
        </div>
        {state ? (
          <MetricState state={state} family={stateFamily} label={title} title={stateTitle} description={stateDescription} actionLabel={stateActionLabel} onAction={onStateAction} />
        ) : (
          children
        )}
        {footer ?? (footerProps ? <MetricFooter {...footerProps} /> : null)}
      </Card>
    );
  },
);
MetricShell.displayName = 'MetricShell';
