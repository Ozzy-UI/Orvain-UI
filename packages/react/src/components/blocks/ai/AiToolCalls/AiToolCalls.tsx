import { forwardRef, useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enGeneralAgent, enGeneralAiToolCall, enGeneralAiPanelState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { Badge } from '../../../Badge';
import { AiToolCall, type AiToolCallProps } from '../../../AiToolCall';
import { ApprovalPanel } from '../../../ApprovalPanel';
import type { PersonaId } from '../../../Avatar';
import { BranchRail } from '../../../BranchRail';
import { FlatButton } from '../../../FlatButton';
import { AiMessageActions, type AiMessageActionKey, type AiMessageFeedback } from '../AiMessageActions';
import { AiAnswerHead } from '../AiAnswerHead';
import { AiChatTurn } from '../AiChatTurn';
import { AiReveal } from '../AiReveal';
import { AiSourceStack } from '../AiSourceStack';
import { Text } from '../../../Text';
import { TypingCaret } from '../../../TypingCaret';
import styles from '@orvain/styles/components/blocks/ai/AiToolCalls/AiToolCalls.module.css';
import { Fold } from '../../../Fold';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import { RetryPill } from '../../state/RetryPill';

/** `working`: calls run (the header works). `waiting`: a call asks you.
 *  `failed`: a call stopped. `writing`: the answer streams. `done`. */
export type AiToolCallsStatus = 'working' | 'waiting' | 'failed' | 'writing' | 'done';

/** One call in the list: an AiToolCall's data, with what it asks or how it failed. */
export interface AiToolCallsCall
  extends Omit<AiToolCallProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'panel' | 'railNode' | 'view' | 'onViewChange' | Exclude<keyof HTMLAttributes<HTMLLIElement>, 'title'>> {
  key: string;
  /** While it asks (`status: 'waiting'`): what it will do, in one sentence. */
  approval?: { text: string; allowLabel?: string };
  /** Once failed: what did and did not happen, said first. */
  failure?: { text: string; skipLabel?: string };
}

/** What you asked, as a bubble on the right. */
export interface AiToolCallsAsk {
  text: string;
  name?: string;
  avatar?: string;
  persona?: PersonaId;
}

export interface AiToolCallsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  ask: AiToolCallsAsk;
  status: AiToolCallsStatus;
  /** The header's words while it works ("Preparing the refund"). Once writing or done it reads "Used 4 tools". */
  phase?: string;
  /** Seconds at work, after the phase. */
  seconds?: number;
  calls: AiToolCallsCall[];
  /** The call whose well is open (controlled). Default the one at work. */
  openCall?: string | null;
  defaultOpenCall?: string | null;
  onOpenCallChange?: (key: string | null) => void;
  /** The list of calls under the header (controlled). Default open. */
  callsOpen?: boolean;
  defaultCallsOpen?: boolean;
  onCallsOpenChange?: (open: boolean) => void;
  /** The answer. While `writing`, pass what is written so far; new words fade in. */
  answer?: string;
  /** Under the answer, quieter ("4 tools · 2.9s"). */
  summary?: string;
  messageActions?: AiMessageActionKey[];
  onMessageAction?: (key: AiMessageActionKey) => void;
  feedback?: AiMessageFeedback | null;
  onFeedbackChange?: (feedback: AiMessageFeedback | null) => void;
  /** Allow ↵ on the call that asks. */
  onAllow?: (key: string) => void;
  /** Decline Esc on the call that asks. */
  onDecline?: (key: string) => void;
  /** Try again on a failed call. */
  onRetry?: (key: string) => void;
  /** Skip on a failed call. */
  onSkip?: (key: string) => void;
  /** Under the actions, e.g. AiFeedback. */
  feedbackPanel?: ReactNode;
  /** Loading, nothing to show, or failed: the card's body becomes the shared state. */
  state?: BlockBodyStateName;
  /** The error state's Retry (not a call's Try again, which is `onRetry`). */
  onReload?: () => void;
}

/**
 * AiToolCalls — an agent's tool calls, worked in the open in one light card.
 * Your ask on the right; the header works beside the Rising star with a stack
 * of the apps it calls (their slots fill as calls finish). The calls sit on one
 * rail as AiToolCall rows: done calls are one line with a receipt, the call at
 * work opens into its well (Sent, Tries, Got back), a call that moves money
 * asks first in the row, a failed call says what did not happen and offers Try
 * again or Skip. The answer streams in after, then AiMessageActions.
 */
export const AiToolCalls = forwardRef<HTMLDivElement, AiToolCallsProps>(
  (
    {
      ask,
      status,
      phase,
      seconds,
      calls,
      openCall,
      defaultOpenCall,
      onOpenCallChange,
      callsOpen: callsOpenProp,
      defaultCallsOpen = true,
      onCallsOpenChange,
      answer,
      summary,
      messageActions = ['copy', 'retry', 'good', 'bad'],
      onMessageAction,
      feedback,
      onFeedbackChange,
      onAllow,
      onDecline,
      onRetry,
      onSkip,
      feedbackPanel,
      state,
      onReload,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiToolCall, enGeneralAgent, enGeneralAiPanelState);
    const listId = useId();
    const atWork = calls.find((c) => c.status === 'running' || c.status === 'waiting' || c.status === 'failed')?.key ?? null;
    const [picked, setPicked] = useState<string | null | undefined>(defaultOpenCall);
    const open = openCall !== undefined ? openCall : picked !== undefined ? picked : atWork;
    const setOpen = (key: string | null) => {
      if (openCall === undefined) setPicked(key);
      onOpenCallChange?.(key);
    };
    const [listOpen, setListOpen] = useControllableState({ value: callsOpenProp, defaultValue: defaultCallsOpen, onChange: onCallsOpenChange, name: 'AiToolCalls callsOpen' });

    const working = status === 'working' || status === 'waiting' || status === 'failed';
    const done = calls.filter((c) => c.status === 'done').length;
    const reached = [...calls].reverse().find((c) => c.status != null && c.status !== 'pending')?.key ?? null;
    const label = (status !== 'done' && status !== 'writing' ? phase : undefined) ?? t(done === 1 ? 'general.aiToolCall.usedOne' : 'general.aiToolCall.usedOther', { count: done });
    const writing = status === 'writing';
    // The stack shows the apps already called: no grey slots for calls still queued.
    const started = calls.filter((c) => c.status !== 'pending').map((c) => ({ key: c.key, app: c.app }));
    const meta = (
      <>
        {status === 'working' && seconds != null && <Text as="span" variant="caption" tone="muted" numeric>{seconds}s</Text>}
        {status === 'waiting' && <Badge size="2xs" intent="warning" appearance="soft" pill>{t('general.aiToolCall.asks')}</Badge>}
        {status === 'failed' && <Badge size="2xs" intent="error" appearance="soft" pill>{t('general.agent.status.failed')}</Badge>}
        {started.length > 0 && <AiSourceStack sources={started} open={listOpen} />}
      </>
    );

    const panelOf = (c: AiToolCallsCall) => {
      if (c.status === 'waiting' && c.approval)
        return (
          <ApprovalPanel
            {...(c.approval.allowLabel ? { allowLabel: c.approval.allowLabel } : {})}
            {...(onAllow ? { onAllow: () => onAllow(c.key) } : {})}
            {...(onDecline ? { onDecline: () => onDecline(c.key) } : {})}
          >
            {c.approval.text}
          </ApprovalPanel>
        );
      if (c.status === 'failed' && c.failure)
        return (
          <ApprovalPanel
            tone="failed"
            actions={
              onRetry || onSkip ? (
                <>
                  {onRetry && <RetryPill size="xs" onRetry={() => onRetry(c.key)} />}
                  {onSkip && (
                    <FlatButton variant="secondary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={() => onSkip(c.key)}>
                      {c.failure.skipLabel ?? t('general.aiToolCall.skip')}
                    </FlatButton>
                  )}
                </>
              ) : undefined
            }
          >
            {c.failure.text}
          </ApprovalPanel>
        );
      return undefined;
    };

    if (state)
      return (
        <div ref={ref} className={clsx(styles.root, className)} data-status={status} data-state={state} {...rest}>
          <BlockBodyState state={state} {...(onReload ? { onRetry: onReload } : {})} emptyTitle={t('general.aiPanelState.toolCallsEmptyTitle')} emptyText={t('general.aiPanelState.toolCallsEmptyText')} />
        </div>
      );

    return (
      <div ref={ref} className={clsx(styles.root, className)} data-status={status} {...rest}>
        <AiChatTurn
          ask={ask.text}
          askLabel={`${t('general.aiToolCall.you')}:`}
          askAvatar={{ variant: ask.avatar || ask.persona ? 'imageWithBg' : 'soft', ...(ask.persona ? { persona: ask.persona } : {}), ...(ask.name ? { name: ask.name } : {}), ...(ask.avatar ? { src: ask.avatar } : {}) }}
          busy={status === 'working' || writing}
          head={
            <AiAnswerHead
              status={status}
              label={label}
              working={status === 'working'}
              meta={meta}
              {...(status !== 'working' ? { open: listOpen, onToggle: () => setListOpen(!listOpen), controls: listId } : {})}
            />
          }
          footer={
            status === 'done' ? (
              <>
                <div className={styles.foot}>
                  <AiMessageActions
                    size="2xs"
                    filled
                    actions={messageActions}
                    copyText={answer ?? ''}
                    {...(onMessageAction ? { onAction: onMessageAction } : {})}
                    {...(feedback !== undefined ? { feedback } : {})}
                    {...(onFeedbackChange ? { onFeedbackChange } : {})}
                  />
                  {summary != null && <Text as="span" variant="caption" tone="muted" numeric className={styles.count}>{summary}</Text>}
                </div>
                {feedbackPanel}
              </>
            ) : undefined
          }
        >
          <Fold open={listOpen || working} fade id={listId}>
            <BranchRail layout="rail" reached={reached} radius={8}>
              <ol className={styles.list} aria-label={t('general.aiToolCall.calls')}>
                {calls.map((c) => {
                  const { key, approval: _a, failure: _f, ...call } = c;
                  const panel = panelOf(c);
                  const ended = c.status === 'done' || c.status === 'failed';
                  return (
                    <AiToolCall
                      key={key}
                      {...call}
                      railNode={key}
                      open={open === key}
                      onOpenChange={(o) => ended && setOpen(o ? key : null)}
                      {...(panel ? { panel } : {})}
                    />
                  );
                })}
              </ol>
            </BranchRail>
          </Fold>
          {answer ? (
            <p className={styles.answer} role="region" aria-label={t('general.aiToolCall.answer')}>
              <AiReveal text={answer} active={writing} />
              {writing && <TypingCaret />}
            </p>
          ) : null}
        </AiChatTurn>
      </div>
    );
  },
);
AiToolCalls.displayName = 'AiToolCalls';
