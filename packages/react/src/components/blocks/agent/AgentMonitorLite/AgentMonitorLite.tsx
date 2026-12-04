import { forwardRef, useRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { AgentMonitorMotion, enGeneralAgent, formatRunClock, formatCost } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useMessages } from '../../../../internal/useMessages';
import { AiMark, type AiMarkState } from '../../../AiMark';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { Logo } from '../../../Asset';
import { BranchRail } from '../../../BranchRail';
import { SegmentedProgress, type SegmentedProgressSegment } from '../../../SegmentedProgress';
import { StepRow } from '../../../StepRow';
import { AgentEmptyLine, AgentPill } from '../AgentShellParts';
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
 * @deprecated Use the `lite` option of AgentMonitor: `<AgentMonitor lite … />` shows this same cut. AgentMonitorLite stays so the free package, the website and existing code keep working.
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
        className={clsx(shell.tray, className)}
        data-agent-block=""
        data-status={status}
        {...rest}
      >
        <div className={shell.header} data-tone={status}>
          <div className={shell.top}>
            <AiMark appearance="star" size="md" state={STAR[status]} />
            <div className={shell.titles}>
              <span className={shell.title}>{title}</span>
              {subtitle != null && <span className={shell.sub}>{subtitle}</span>}
            </div>
            <AgentPill tone={status} role="status" data-mon-pill="">
              {t(`general.agent.status.${PILL[status]}`)}
            </AgentPill>
          </div>
          <div className={shell.kpis}>
            <div className={shell.kpi}>
              <span className={shell.kpiValue}>{formatRunClock(elapsed)}</span>
              <span className={shell.kpiLabel}>{t('general.agent.elapsed')}</span>
            </div>
            <div className={shell.kpi}>
              <AnimatedNumber
                className={shell.kpiValue}
                value={spent}
                format={formatSpent}
                duration={700}
              />
              <span className={shell.kpiLabel}>{t('general.agent.spent')}</span>
            </div>
            <div className={shell.kpi}>
              <span className={shell.kpiValue}>
                <AnimatedNumber value={doneCount} duration={700} />
                <span className={shell.kpiUnit}>/{total}</span>
              </span>
              <span className={shell.kpiLabel}>{t('general.agent.steps')}</span>
            </div>
          </div>
          <div className={shell.strip}>
            <SegmentedProgress tone="ink" segments={segments} label={t('general.agent.timeline')} />
          </div>
        </div>

        <div className={shell.card}>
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
        </div>
      </div>
    );
  },
);
AgentMonitorLite.displayName = 'AgentMonitorLite';
