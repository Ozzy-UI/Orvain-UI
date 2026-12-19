import { forwardRef, useRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { AgentMonitorMotion, enGeneralAgent, formatRunClock, formatCost } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useMessages } from '../../../../internal/useMessages';
import type { AiMarkState } from '../../../AiMark';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { Logo } from '../../../Asset';
import { BranchRail } from '../../../BranchRail';
import { SegmentedProgress, type SegmentedProgressSegment } from '../../../SegmentedProgress';
import { StepRow } from '../../../StepRow';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import { AgentEmptyLine, AgentHeader } from '../AgentShellParts';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/** Where a step is. */
export type AgentMonitorLiteStepStatus = 'running' | 'done' | 'failed';

/** Where the whole run is. */
export type AgentMonitorLiteStatus = 'running' | 'done' | 'failed';

export interface AgentMonitorLiteStep {
  key: string;
  /** The app it works in (its tile). */
  app: LogoName;
  /** Present tense while it runs, past tense once done. */
  title: string;
  /** What it touched ("Releases / v3.2.0 · 412 words"). */
  meta?: string;
  /** Its time on the right ("11.4s"). */
  time?: string;
  /** Default `done`. */
  status?: AgentMonitorLiteStepStatus;
}

export interface AgentMonitorLiteProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The agent's name ("Release agent"). */
  title: string;
  /** Under the name ("web-app v3.2"). */
  subtitle?: string;
  /** Default `running`. */
  status?: AgentMonitorLiteStatus;
  /** Seconds since it started. */
  elapsed: number;
  /** Money spent so far. */
  spent: number;
  /** Format of `spent`. Default `formatCost` ($0.018). */
  formatSpent?: (value: number) => string;
  /** Steps in the order they ran. The card shows the newest `shown`, newest on top. */
  steps: AgentMonitorLiteStep[];
  /** Steps in the whole run; the ones not started yet sit at the end of the bar. Default `steps.length`. */
  totalSteps?: number;
  /** How many recent steps the card shows. Default 3. */
  shown?: number;
  /** Replaces the card body: a skeleton while it loads, the empty picture, or the error with a Retry pill. */
  state?: BlockBodyStateName;
  /** Retry on the error state. */
  onRetry?: () => void;
}

const STAR: Record<AgentMonitorLiteStatus, AiMarkState> = {
  running: 'thinking',
  done: 'done',
  failed: 'idle',
};
const PILL = { running: 'running', done: 'finished', failed: 'failed' } as const;

/**
 * AgentMonitorLite — the free version of AgentMonitor: one agent at work in an
 * ink header (its clock, what it has spent, steps done and a progress bar) and
 * the last few steps under it, newest on top. A new step slides in and the
 * oldest leaves. No approvals, no step details, no fold and no run controls.
 *
 * The same cut as `<AgentMonitor lite … />`; this is the implementation behind the free-pack export of AgentMonitorLite.
 */
export const AgentMonitorLite = forwardRef<HTMLDivElement, AgentMonitorLiteProps>(
  (
    {
      title,
      subtitle,
      status = 'running',
      elapsed,
      spent,
      formatSpent = formatCost,
      steps,
      totalSteps,
      shown = 3,
      state,
      onRetry,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAgent);
    const doneCount = steps.filter((s) => (s.status ?? 'done') === 'done').length;
    const total = Math.max(totalSteps ?? steps.length, steps.length);
    const segments: SegmentedProgressSegment[] = [
      ...steps.map((s) => ({ key: s.key, status: s.status ?? 'done', label: s.title })),
      ...Array.from({ length: total - steps.length }, (_, i) => ({
        key: `queued-${i}`,
        status: 'pending' as const,
      })),
    ];
    const recent = steps.slice(-Math.max(1, shown)).reverse();

    // rows grow in, badges pop, the pill's label swaps in place
    const own = useRef<HTMLDivElement | null>(null);
    const motion = useRef<AgentMonitorMotion | null>(null);
    useIsomorphicLayoutEffect(() => {
      motion.current ??= new AgentMonitorMotion();
      motion.current.sync(own.current, { status, now: '', next: '' });
    });
    const setRef = (node: HTMLDivElement | null) => {
      own.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <div
        ref={setRef}
        className={clsx(shell.tray, shell.amber, className)}
        data-agent-block=""
        data-status={status}
        {...rest}
      >
        <AgentHeader
          blank={!!state}
          mark={{ state: STAR[status] }}
          title={title}
          subtitle={subtitle}
          tone={status}
          pill={{ tone: status, label: t(`general.agent.status.${PILL[status]}`), attrs: { 'data-mon-pill': '' } }}
          kpis={[
            { key: 'elapsed', value: formatRunClock(elapsed), label: t('general.agent.elapsed') },
            { key: 'spent', value: <AnimatedNumber value={spent} format={formatSpent} />, label: t('general.agent.spent') },
            { key: 'steps', value: <AnimatedNumber value={doneCount} />, unit: `/${total}`, label: t('general.agent.steps') },
          ]}
          strip={<SegmentedProgress tone="ink" segments={segments} label={t('general.agent.timeline')} />}
        />

        <div className={shell.card}>
          {state ? (
            <BlockBodyState state={state} illustration="processing-filled-floor" emptyTitle={t('general.agent.state.monitor.title')} emptyText={t('general.agent.state.monitor.text')} {...(onRetry ? { onRetry } : {})} />
          ) : (
            <>
          {steps.length === 0 && (
            <AgentEmptyLine>{t('general.agent.monitor.empty')}</AgentEmptyLine>
          )}
          <BranchRail layout="rail">
            <ol
              className={shell.list}
              aria-label={t('general.agent.steps.label')}
              data-step-list=""
            >
              {recent.map((s) => (
                <StepRow
                  key={s.key}
                  data-step={s.key}
                  tile={<Logo name={s.app} appearance="tile" />}
                  title={s.title}
                  meta={s.meta}
                  {...(s.time != null ? { time: s.time } : {})}
                  status={s.status ?? 'done'}
                />
              ))}
            </ol>
          </BranchRail>
            </>
          )}
        </div>
      </div>
    );
  },
);
AgentMonitorLite.displayName = 'AgentMonitorLite';
