import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { enDataMetricParts } from '@orvain/utils';
import { ChartState, type ChartStateFamily } from '../Chart/ChartState';
import { FlatButton } from '../FlatButton';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** `loading` Skeleton blocks, `empty` with the one action that fixes it, or `error` with Retry. */
  state: 'loading' | 'empty' | 'error';
  /** The card's title, read while loading ("Loading revenue"). */
  label: string;
  /** Message (empty, error): what is wrong in plain words. */
  title?: string | undefined;
  /** Second line (empty, error). */
  description?: string | undefined;
  /** Action label (empty: the fix; error: default "Retry"). */
  actionLabel?: string | undefined;
  onAction?: (() => void) | undefined;
  /** Keep the loaded card's height (px, default 200), set as a CSS custom property. */
  height?: number | undefined;
  /** The loading skeleton's shape: `line` (default) for a card that holds a chart, `panel` for a card that holds a figure only. */
  family?: ChartStateFamily | undefined;
}

/** Loading, empty and error keep the card's shape so the grid never jumps. The body is the shared ChartState, like every chart's. */
export const MetricState = forwardRef<HTMLDivElement, MetricStateProps>(
  ({ state, label, title, description, actionLabel, onAction, height, family = 'line', className, style, ...rest }, ref) => {
    const t = useMessages(enDataMetricParts);
    const box = height == null ? style : ({ ...style, '--metric-body-height': `${height}px` } as CSSProperties);
    const label2 = actionLabel ?? (state === 'error' ? t('data.metricParts.retry') : undefined);
    // the pill that fixes it: an error's default is ChartState's own Retry; an empty state's action (or a custom label) is set here
    const action =
      onAction && label2 && (state === 'empty' || actionLabel) ? (
        <FlatButton variant="secondary" intent="neutral" size="3xs" pill leftIcon={false} rightIcon={false} label={label2} onClick={onAction} />
      ) : undefined;
    return (
      <div ref={ref} className={clsx(styles.body, className)} style={box} {...rest}>
        <ChartState
          state={state}
          family={family}
          name={label}
          style={{ '--chart-state-h': 'var(--metric-body-height, var(--orvain-metrics-layout-state-height))' } as CSSProperties}
          emptyTitle={state === 'empty' ? title : undefined}
          emptyText={state === 'empty' ? description : undefined}
          errorTitle={state === 'error' ? title : undefined}
          errorText={state === 'error' ? description : undefined}
          retry={state === 'error' && !action && !!onAction}
          onRetry={onAction}
          actions={action}
        />
      </div>
    );
  },
);
MetricState.displayName = 'MetricState';
