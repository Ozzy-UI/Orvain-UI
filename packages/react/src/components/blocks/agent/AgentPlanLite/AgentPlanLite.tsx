import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { enGeneralAgent, formatRunClock } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { AiMarkState } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import { IconBase } from '../../../Icon/IconBase';
import { SegmentedProgress } from '../../../SegmentedProgress';
import { StatusIcon } from '../../../StatusIcon';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import { AgentEmptyLine, AgentHeader } from '../AgentShellParts';
import { Text } from '../../../Text';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';
import styles from '@orvain/styles/components/blocks/agent/AgentPlanLite/AgentPlanLite.module.css';
import { Fold } from '../../../Fold';

export type AgentPlanLiteStepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface AgentPlanLiteStep {
  key: string;
  /** What the step does ("Read the billing code and find every place we charge a card"). */
  title: string;
  /** The tool it calls and on what, in code type ("repo.search · src/billing"). Shows while the step runs. */
  tool?: string;
  /** A glyph before the tool (an icon name or definition). */
  icon?: IconSource;
  /** Default `pending`. */
  status?: AgentPlanLiteStepStatus;
}

/**
 * AgentPlanLite — the free version of AgentPlan: the goal in an ink header
 * with "Step n of N" and a progress bar, and the plan as a checklist that
 * ticks itself off. The step at work opens in place to show the tool it is
 * using. No editing, no Run plan bar, no approvals and no result card.
 *
 * The same cut as `<AgentPlan lite … />`; this is the implementation behind the free-pack export of AgentPlanLite.
 */
export interface AgentPlanLiteProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The goal ("Move billing to Stripe"). */
  title: string;
  /** Under the title. Default "Step n of N · running", or "Done · N steps" once every step is done. */
  subtitle?: string;
  steps: AgentPlanLiteStep[];
  /** Seconds since it started; shows a clock on the right of the header. */
  elapsed?: number;
  /** Replaces the card body: a skeleton while it loads, the empty picture, or the error with a Retry pill. */
  state?: BlockBodyStateName;
  /** Retry on the error state. */
  onRetry?: () => void;
}

const two = (n: number) => String(n).padStart(2, '0');

export const AgentPlanLite = forwardRef<HTMLDivElement, AgentPlanLiteProps>(
  ({ title, subtitle, steps, elapsed, state, onRetry, className, ...rest }, ref) => {
    const t = useMessages(enGeneralAgent);
    const currentIndex = steps.findIndex((s) => s.status === 'running');
    const allDone = steps.length > 0 && steps.every((s) => s.status === 'done');
    const failed = steps.some((s) => s.status === 'failed');
    const markState: AiMarkState = currentIndex >= 0 ? 'thinking' : allDone ? 'done' : 'idle';
    const sub =
      subtitle ??
      (currentIndex >= 0
        ? t('general.agent.planRunning', { n: currentIndex + 1, total: steps.length })
        : allDone
          ? t('general.agent.planDone', { total: steps.length })
          : `${steps.length} ${t('general.agent.steps').toLowerCase()}`);

    return (
      <div
        ref={ref}
        className={clsx(shell.tray, shell.amber, className)}
        data-agent-block=""
        data-status={currentIndex >= 0 ? 'running' : allDone ? 'done' : failed ? 'failed' : 'draft'}
        {...rest}
      >
        <AgentHeader
          blank={!!state}
          mark={{ state: markState }}
          title={title}
          subtitle={<span role="status">{sub}</span>}
          tone={currentIndex >= 0 ? 'running' : 'idle'}
          {...(elapsed != null ? { pill: { tone: 'clock', label: formatRunClock(elapsed) } } : {})}
          strip={
            <SegmentedProgress
              tone="ink"
              label={t('general.agent.plan')}
              segments={steps.map((s) => ({ key: s.key, status: s.status ?? 'pending', label: s.title }))}
            />
          }
        />

        <div className={clsx(shell.card, styles.card)}>
          {state ? (
            <BlockBodyState state={state} illustration="tasks-filled-floor" emptyTitle={t('general.agent.state.plan.title')} emptyText={t('general.agent.state.plan.text')} {...(onRetry ? { onRetry } : {})} />
          ) : (
            <>
          {steps.length === 0 && <AgentEmptyLine>{t('general.agent.plan.empty')}</AgentEmptyLine>}
          <ol className={styles.list} aria-label={t('general.agent.plan')}>
            {steps.map((s, i) => {
              const status = s.status ?? 'pending';
              return (
                <li
                  key={s.key}
                  className={styles.row}
                  data-status={status}
                  aria-current={status === 'running' ? 'step' : undefined}
                >
                  <span
                    className={styles.num}
                    aria-hidden={status === 'done' || status === 'failed' ? undefined : true}
                  >
                    {status === 'done' || status === 'failed' ? (
                      <StatusIcon status={status} />
                    ) : (
                      two(i + 1)
                    )}
                  </span>
                  <div>
                    <AiShimmerText className={styles.text} active={status === 'running'}>
                      {s.title}
                    </AiShimmerText>
                    {s.tool && (
                      <Fold open={status === 'running'}>
                        <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="mono" className={styles.tool}>
                          {s.icon != null && (
                            <IconBase icon={s.icon} size="sm" aria-hidden="true" />
                          )}
                          <span>{s.tool}</span>
                        </Text>
                      </Fold>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
            </>
          )}
        </div>
      </div>
    );
  },
);
AgentPlanLite.displayName = 'AgentPlanLite';
