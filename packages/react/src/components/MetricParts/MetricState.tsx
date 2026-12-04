import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconAlert } from '@orvain/icons';
import { enDataMetricParts } from '@orvain/utils';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';
import { Skeleton } from '../Skeleton';
import { useMessages } from '../../internal/useMessages';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

export interface MetricStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** `loading` tick skeletons, `empty` with the one action that fixes it, or `error` with Retry. */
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
  /** Keep the loaded card's height (px, default 200). */
  height?: number | undefined;
}

function StateTicks() {
  return (
    <svg className={styles.stateTicks} viewBox="0 0 300 28" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: 75 }, (_, k) => (
        <rect key={k} x={k * 4} y="24" width="1.5" height="4" rx=".75" fill="var(--orvain-chart-canvas-texture-faint)" />
      ))}
      <line x1="0" x2="300" y1="12" y2="12" stroke="var(--orvain-chart-canvas-texture-strong)" strokeDasharray="1 3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Loading, empty and error keep the card's shape so the grid never jumps. */
export const MetricState = forwardRef<HTMLDivElement, MetricStateProps>(
  ({ state, label, title, description, actionLabel, onAction, height = 200, className, style, ...rest }, ref) => {
    const t = useMessages(enDataMetricParts);
    const box = { ...style, ['--metric-body-height' as string]: `${height}px` };
    if (state === 'loading') {
      return (
        <div ref={ref} className={clsx(styles.body, styles.skeletonTone, className)} style={box} role="status" {...rest}>
          <VisuallyHidden>{t('data.metricParts.loading', { title: label })}</VisuallyHidden>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-hidden="true">
            <Skeleton shape="rect" className={styles.skeleton} width={152} height={40} radius="calc(var(--orvain-border-radius-sm) * 1px)" />
            <div style={{ display: 'flex', gap: 8 }}>
              <Skeleton shape="text" width={64} height={20} radius="999px" />
              <Skeleton shape="text" width={110} height={10} radius={5} />
            </div>
          </div>
          <Skeleton shape="rect" className={styles.skeleton} height={72} radius={8} />
        </div>
      );
    }
    return (
      <div ref={ref} className={clsx(styles.body, className)} style={box} role={state === 'error' ? 'alert' : undefined} {...rest}>
        <div className={styles.stateBody}>
          <StateTicks />
          {state === 'error' ? (
            <span className={styles.stateIcon} aria-hidden="true">
              <IconBase icon={iconAlert} size={14} />
            </span>
          ) : null}
          {title ? <p className={styles.stateTitle}>{title}</p> : null}
          {description ? <p className={styles.stateText}>{description}</p> : null}
          {onAction ? (
            <FlatButton
              className={styles.stateAction}
              variant="soft"
              intent="neutral"
              size="3xs"
              pill
              leftIcon={false}
              rightIcon={false}
              label={actionLabel ?? (state === 'error' ? t('data.metricParts.retry') : '')}
              onClick={onAction}
            />
          ) : null}
        </div>
      </div>
    );
  },
);
MetricState.displayName = 'MetricState';
