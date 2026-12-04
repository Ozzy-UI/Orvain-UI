import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { AiMark } from '../../../AiMark';
import { Logo } from '../../../Asset';
import { StatusIcon } from '../../../StatusIcon';
import { Text } from '../../../Text';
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
 * cards on a dotted ground, joined by wires. A wire runs dashed while data is
 * on its way and turns solid once the step before it is done; each card ticks
 * when its step is done. Side by side when there is room, stacked on a phone.
 *
 * @deprecated Use the `lite` option of FlowConnector: `<FlowConnector lite … />` shows this same cut. FlowConnectorLite stays so the free package, the website and existing code keep working.
 */
export interface FlowConnectorLiteProps extends HTMLAttributes<HTMLDivElement> {
  /** The steps in order, left to right (three reads best). */
  steps: FlowConnectorLiteStep[];
}

export const FlowConnectorLite = forwardRef<HTMLDivElement, FlowConnectorLiteProps>(
  ({ steps, className, style, ...rest }, ref) => {
    const t = useMessages(enGeneralAgent);
    const word = (s: FlowConnectorLiteStepStatus) =>
      s === 'pending' ? t('general.agent.flowWaiting') : t(`general.agent.status.${s}`);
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
                  <span
                    className={styles.wire}
                    data-state={before === 'done' ? 'solid' : 'dash'}
                    aria-hidden="true"
                  />
                )}
                <div className={styles.head}>
                  {s.app === 'agent' ? (
                    <AiMark
                      appearance="star"
                      size="md"
                      state={status === 'running' ? 'thinking' : 'idle'}
                    />
                  ) : (
                    <Logo name={s.app} appearance="tile" tileSize="lg" />
                  )}
                  <div className={styles.titles}>
                    <Text as="span" size={14} weight="medium" leading="tight" tone="inherit" family="inherit" className={styles.title}>{s.title}</Text>
                    {s.subtitle != null && <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" className={styles.sub}>{s.subtitle}</Text>}
                  </div>
                </div>
                {s.body != null && <div className={styles.body}>{s.body}</div>}
                <div className={styles.state} role="status">
                  <StatusIcon status={status} aria-hidden="true" />
                  <span>{s.label ?? word(status)}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  },
);
FlowConnectorLite.displayName = 'FlowConnectorLite';
