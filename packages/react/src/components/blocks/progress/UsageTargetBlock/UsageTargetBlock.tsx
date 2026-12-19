import { iconAdd01, iconEdit02, iconMinusRounded } from '@orvain/icons';
import { useEffect, useState } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import {
  createUsageMachine,
  enDataMetricParts,
  usageChange,
  usageFigure,
  usageShort,
  usageStatus,
  type UsageTargetMeter,
  enDataProgress,
} from '@orvain/utils';
import base from '@orvain/styles/components/blocks/progress/ProgressBase/ProgressBase.module.css';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { ProgressGlyph } from '../ProgressParts/ProgressGlyph';
import { TrendIcon } from '../../../TrendIcon';
import { RollText } from '../../../RollText';
import { UsageBar } from '../ProgressParts/UsageBar';
import { UsageHead } from '../ProgressParts/UsageHead';
import { UsagePill } from '../ProgressParts/UsagePill';
import { useFocusRequest } from '../ProgressParts/useFocusRequest';
import { useProgressHold } from '../ProgressParts/useHold';
import { useProgressStore } from '../ProgressParts/useStore';
import { useProgressText } from '../ProgressParts/useProgressText';
import { IconButton } from '../../../IconButton';
import { FlatButton } from '../../../FlatButton';
import { Badge } from '../../../Badge';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import { useMessages } from '../../../../internal/useMessages';

export type { UsageTargetMeter };

export interface UsageTargetBlockProps {
  /** The meters the switch offers: used, total, target, step and last period. */
  meters: UsageTargetMeter[];
  /** The card's title. Default "Plan usage". */
  title?: string;
  /** The line under the title. */
  meta?: string;
  /** Where the period ends, as written. Default "1 December". */
  periodEnd?: string;
  /** A target moved. */
  onTargetChange?: (key: string, goal: number) => void;
  /** Shows the shared loading skeleton, empty state or error (with Retry) in place of the figure and bar. */
  state?: BlockBodyStateName | undefined;
  /** Retry was pressed in the error state. */
  onRetry?: (() => void) | undefined;
  className?: string;
}

/**
 * Usage against a target, refined: one bar, one target line, a scale instead of the tick meter.
 * A switch between meters, the figure of the total, a bar with a solid remainder and a target
 * marker with its tag, a status pill (under, on or over target), the change against last month and
 * an Edit target stepper that repeats while held.
 */
export function UsageTargetBlock({ meters, title, meta, onTargetChange, state, onRetry, className }: UsageTargetBlockProps) {
  const t = useProgressText();
  const tm = useMessages(enDataMetricParts, enDataProgress);
  const [key, setKey] = useState((meters[0] as UsageTargetMeter).key);
  const [editing, setEditing] = useState(false);
  const [machine] = useState(() => createUsageMachine(meters));
  const { goals } = useProgressStore(machine.store);
  const { register, request } = useFocusRequest();
  useIsomorphicLayoutEffect(() => {
    machine.listen({ onTargetChange });
  });
  useEffect(() => () => machine.destroy(), [machine]);

  const index = Math.max(0, meters.findIndex((m) => m.key === key));
  const m = meters[index] as UsageTargetMeter;
  const goal = goals[index] as number;
  const over = m.used > goal;
  const change = usageChange(m);
  const lower = useProgressHold(() => machine.step(index, -1));
  const raise = useProgressHold(() => machine.step(index, 1));
  return (
    <div className={clsx(base.root, className)}>
      <div className={clsx(base.mock, styles.mockUsage)}>
        <div className={clsx(base.card, styles.u)}>
          <UsageHead title={title ?? t('data.progress.usage.title')} meta={meta ?? t('data.progress.usage.meta')} meters={meters} value={key} onChange={setKey} />
          {state ? (
            <BlockBodyState state={state} preset="card" emptyTitle={tm('data.metricParts.empty')} onRetry={onRetry} />
          ) : (
          <>
          <div className={styles.figrow}>
            <span className={styles.fig}>
              <span className={styles.n}>
                <RollText look="digits" className={base.roll} value={usageFigure(m, m.used)} />
              </span>
              <span className={styles.u}>{t('data.progress.usage.ofTotal', { total: `${usageFigure(m, m.total)}${m.unit}` })}</span>
            </span>
            <span>
              <UsagePill over={over}>{usageStatus(t, m, goal)}</UsagePill>
            </span>
          </div>
          <div>
            <div className={styles.barw}>
              <UsageBar meter={m} goal={goal} />
            </div>
            <div className={clsx(styles.scale, styles.ax)} aria-hidden="true">
              <span style={{ left: 0 }}>0</span>
              <span style={{ left: '50%' }}>{usageShort(m, m.total / 2)}</span>
              <span style={{ left: '100%' }}>{usageShort(m, m.total)}</span>
            </div>
          </div>
          <div className={styles.ft}>
            <Badge intent="neutral" appearance="soft" pill size="xs" type="leftIcon" leadingIcon={<TrendIcon direction={change >= 0 ? 'up' : 'down'} intent="neutral" />}>
              {t(change >= 0 ? 'data.progress.usage.up' : 'data.progress.usage.down', { percent: Math.abs(change) })}
            </Badge>
            <span>
              {editing ? (
                <span className={styles.edit} role="group" aria-label={t('data.progress.usage.targetWord')}>
                  <IconButton size={32} look="soft" shape="round" aria-label={t('data.progress.usage.lower')} {...lower}><ProgressGlyph glyph={iconMinusRounded} /></IconButton>
                  <span className={styles.v} aria-live="polite">
                    {usageShort(m, goal)}
                  </span>
                  <IconButton size={32} look="soft" shape="round" ref={register('raise')} aria-label={t('data.progress.usage.raise')} {...raise}><ProgressGlyph glyph={iconAdd01} /></IconButton>
                  <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} onClick={() => { request('edit'); setEditing(false); }}>
                    {t('data.progress.usage.done')}
                  </FlatButton>
                </span>
              ) : (
                <FlatButton variant="tertiary" intent="neutral" size="xsm" pill rightIcon={false} swapLeftIcon={<ProgressGlyph glyph={iconEdit02} />} ref={register('edit')} onClick={() => { request('raise'); setEditing(true); }}>{t('data.progress.usage.editTarget')}
                </FlatButton>
              )}
            </span>
          </div>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
