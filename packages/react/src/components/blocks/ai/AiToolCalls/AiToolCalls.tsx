import { forwardRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconChevronDown, iconRefresh } from '@orvain/icons';
import { enGeneralAiToolCall } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { SourceTile } from '../../../../internal/SourceTile';
import { AiMark, type AiMarkState } from '../../../AiMark';
import { AiToolCall, type AiToolCallProps } from '../../../AiToolCall';
import { ApprovalPanel } from '../../../ApprovalPanel';
import type { PersonaId } from '../../../Avatar';
import { BranchRail } from '../../../BranchRail';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { AiMessageActions, type AiMessageActionKey, type AiMessageFeedback } from '../AiMessageActions';
import { AiThinking } from '../AiThinking';
import { Text } from '../../../Text';
import { TypingCaret } from '../../../TypingCaret';
import styles from '@orvain/styles/components/blocks/ai/AiToolCalls/AiToolCalls.module.css';
import { Fold } from '../../../Fold';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { ChatMessage } from '../../../ChatMessage';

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
}

const STAR: Record<AiToolCallsStatus, AiMarkState> = {
  working: 'thinking',
  waiting: 'waiting',
  failed: 'idle',
  writing: 'responding',
  done: 'done',
};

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
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiToolCall);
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
    const words = (answer ?? '').split(' ').filter(Boolean);
    const writing = status === 'writing';

    const stack = (
      <span className={styles.stack} aria-hidden="true">
        {calls.map((c, i) => (
          <span key={c.key} className={styles.slot} data-on={c.status === 'done' || undefined} style={{ '--i': i } as CSSProperties}>
            <SourceTile app={c.app} size="xs" />
          </span>
        ))}
      </span>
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
                  {onRetry && (
                    <FlatButton variant="primary" intent="neutral" size="xs" rightIcon={false} swapLeftIcon={<IconBase icon={iconRefresh} size={14} aria-hidden="true" />} onClick={() => onRetry(c.key)}>
                      {t('general.aiToolCall.tryAgain')}
                    </FlatButton>
                  )}
                  {onSkip && (
                    <FlatButton variant="secondary" intent="neutral" size="xs" leftIcon={false} rightIcon={false} onClick={() => onSkip(c.key)}>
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

    return (
      <div ref={ref} className={clsx(styles.root, className)} data-status={status} {...rest}>
        <ChatMessage
          own
          appearance="ask"
          className={styles.ask}
          avatarSize={32}
          avatar={{ variant: ask.avatar || ask.persona ? 'imageWithBg' : 'text', ...(ask.persona ? { persona: ask.persona } : {}), ...(ask.name ? { name: ask.name } : {}), ...(ask.avatar ? { src: ask.avatar } : {}) }}
        >
          <VisuallyHidden>{t('general.aiToolCall.you')}: </VisuallyHidden>
          {ask.text}
        </ChatMessage>

        <div className={styles.message}>
          <div className={styles.head} data-tone={status === 'waiting' ? 'needs' : status === 'failed' ? 'bad' : undefined}>
            <AiMark appearance="star" size="sm" state={STAR[status]} />
            {status === 'working' ? (
              <AiThinking className={styles.thinking} appearance="inline" status="working" label={label} {...(seconds != null ? { seconds } : {})} steps={[]} after={stack} />
            ) : (
              <FlatButton
                className={styles.toggle}
                variant="tertiary"
                intent="neutral"
                size="xs"
                leftIcon={false}
                aria-expanded={listOpen}
                swapRightIcon={
                  <span className={styles.chevron}>
                    <IconBase icon={iconChevronDown} size={14} aria-hidden="true" />
                  </span>
                }
                onClick={() => setListOpen(!listOpen)}
              >
                <span className={styles.summary}>{label}</span>
                {stack}
              </FlatButton>
            )}
          </div>

          <Fold open={listOpen || working} fade>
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

          {words.length > 0 && (
            <div className={styles.answer} role="region" aria-label={t('general.aiToolCall.answer')}>
              <p>
                {words.map((w, i) => (
                  <span key={i} className={writing ? styles.word : undefined}>
                    {i > 0 ? ' ' : ''}
                    {w}
                  </span>
                ))}
                {writing && <TypingCaret />}
              </p>
            </div>
          )}

          {status === 'done' && (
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
                {summary != null && <Text as="span" size={12} weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric className={styles.count}>{summary}</Text>}
              </div>
              {feedbackPanel != null && <div className={styles.feedback}>{feedbackPanel}</div>}
            </>
          )}
        </div>
      </div>
    );
  },
);
AiToolCalls.displayName = 'AiToolCalls';
