import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { enGeneralAgent, enGeneralAgentState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { CanvasNodeState } from '../../../CanvasNode';
import { CanvasNode } from '../../../CanvasNode';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import { FlowMark } from '../FlowConnector/FlowMark';
import { FlowWell } from '../FlowConnector/FlowWell';
import { FlowWire } from '../FlowConnector/FlowWire';
import styles from '@orvain/styles/components/blocks/canvas/FlowConnectorLite/FlowConnectorLite.module.css';

export type FlowConnectorLiteStepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface FlowConnectorLiteStep {
  key: string;
  /** The app the step runs in (its tile), or `agent` for the Rising star. */
  app: LogoName | 'agent';
  /** The step's name ("Write the recap"). */
  title: string;
  /** Under the name ("Slack", "Figma · Launch v2"). */
  subtitle?: string;
  /** What the step holds or made, in the well ("Waits for the recap"). */
  body?: string;
  /** Default `pending`. */
  status?: FlowConnectorLiteStepStatus;
  /** The line under the well ("Reading", "0.9s"). Default the status word. */
  label?: string;
}

/**
 * FlowConnectorLite — the free version of FlowConnector: up to four step
 * cards, joined by wires. A wire runs dashed while data is
 * on its way and turns solid once the step before it is done; each card ticks
 * when its step is done. Side by side when there is room, stacked on a phone.
 *
 * The same cut as `<FlowConnector lite … />`; this is the implementation behind the free-pack export of FlowConnectorLite.
 */
export interface FlowConnectorLiteProps extends HTMLAttributes<HTMLDivElement> {
  /** The steps in order, left to right (three reads best). */
  steps: FlowConnectorLiteStep[];
  /** Swap the cards for a loading, empty or error state. No steps shows the empty one. */
  state?: BlockBodyStateName;
  /** The error state's Retry. */
  onRetry?: () => void;
}

const NODE_STATE: Record<FlowConnectorLiteStepStatus, CanvasNodeState> = {
  pending: 'idle',
  running: 'running',
  done: 'done',
  failed: 'failed',
};

/** The free cut is built from the same parts as FlowConnector: CanvasNode cards, FlowMark, FlowWell and CanvasNodePort wires. */
export const FlowConnectorLite = forwardRef<HTMLDivElement, FlowConnectorLiteProps>(
  ({ steps, state: stateProp, onRetry, className, style, ...rest }, ref) => {
    const t = useMessages(enGeneralAgent, enGeneralAgentState);
    const state = stateProp ?? (steps.length === 0 ? 'empty' : undefined);
    const word = (s: FlowConnectorLiteStepStatus) =>
      s === 'pending' ? t('general.agent.flowWaiting') : t(`general.agent.status.${s}`);
    if (state) {
      return (
        <div ref={ref} className={clsx(styles.root, className)} style={style} {...rest}>
          <BlockBodyState state={state} preset="card" emptyTitle={t('general.agentState.flow')} emptyText={t('general.agentState.flowText')} onRetry={onRetry} />
        </div>
      );
    }
    return (
      <div
        ref={ref}
        className={clsx(styles.root, className)}
        style={{ ['--flw-count' as string]: Math.max(1, steps.length), ...style } as CSSProperties}
        {...rest}
      >
        <ol className={styles.cards} aria-label={t('general.agent.flowLabel')}>
          {steps.map((s, i) => {
            const status = s.status ?? 'pending';
            const before = i > 0 ? (steps[i - 1]?.status ?? 'pending') : undefined;
            return (
              <li
                key={s.key}
                className={styles.card}
                data-status={status}
                aria-current={status === 'running' ? 'step' : undefined}
              >
                {before && (
                  <FlowWire
                    state={before === 'done' ? 'solid' : 'dash'}
                    portIds={[`${steps[i - 1]!.key}.out`, `${s.key}.in`]}
                  />
                )}
                <CanvasNode
                  className={styles.node}
                  nodeKey={s.key}
                  x={0}
                  y={0}
                  style={{ width: 'auto' }}
                  mark={
                    <FlowMark
                      {...(s.app === 'agent' ? { agent: true, state: status === 'running' ? 'thinking' : 'idle' } : { logo: s.app })}
                      aiSize="md"
                      tileSize="lg"
                    />
                  }
                  title={s.title}
                  subtitle={s.subtitle}
                  state={NODE_STATE[status]}
                >
                  {s.body != null && <FlowWell className={styles.body}>{s.body}</FlowWell>}
                  <div className={styles.state} role="status">
                    {s.label ?? word(status)}
                  </div>
                </CanvasNode>
              </li>
            );
          })}
        </ol>
      </div>
    );
  },
);
FlowConnectorLite.displayName = 'FlowConnectorLite';
