import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { BlockBodyState, type BlockBodyStateName } from '../../state/BlockBodyState';
import {
  iconClock,
  iconClose,
  iconCloseCircle,
  iconFlag,
  iconLink,
  iconListBullet,
  iconMoreHorizontal,
  iconTarget,
  iconText,
  type IconSource,
} from '@orvain/icons';
import { enGeneralAiFeedback, type OrvainMessageKey, enGeneralAiState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { IconBase } from '../../../Icon/IconBase';
import { Tag } from '../../../Tag';
import { AiReceipt } from '../AiReceipt';
import { TextArea } from '../../../TextArea/TextArea';
import type { AiMessageFeedback } from '../AiMessageActions';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/ai/AiFeedback/AiFeedback.module.css';
import { Fold } from '../../../Fold';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** `open`: the question and its reasons. `sending`: Send shimmers in place.
 *  `sent`: the well folds to its receipt. */
export type AiFeedbackStatus = 'open' | 'sending' | 'sent';

/** A reason pill. */
export interface AiFeedbackReason {
  key: string;
  label: string;
  /** A quiet icon (name or definition) at the start of the tag; a check takes
   *  its place once picked. */
  icon?: IconSource;
  /** The note's placeholder once this reason is picked ("What has changed since?"). */
  prompt?: string;
}

/** What Send hands over. */
export interface AiFeedbackValue {
  rating: AiMessageFeedback;
  reason: string;
  note: string;
  /** The passage marked as wrong. */
  quote?: string;
}

export interface AiFeedbackProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSubmit' | 'defaultValue'> {
  /** The thumb that was pressed: Good asks what worked (one press sends);
   *  Bad asks what went wrong and takes a note. */
  rating: AiMessageFeedback;
  /** Default `open`. */
  status?: AiFeedbackStatus;
  /** The pills. Default three for Good, six for Bad. */
  reasons?: AiFeedbackReason[];
  /** The question. Default `general.aiFeedback.questionGood` / `questionBad`. */
  question?: string;
  /** The picked reason (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (reason: string | null) => void;
  /** The note (controlled). */
  note?: string;
  defaultNote?: string;
  onNoteChange?: (note: string) => void;
  /** The passage marked as wrong in the answer: a dismissible tag beside Send. */
  quote?: string | null;
  /** Shows the quote's ×. */
  onQuoteRemove?: () => void;
  /** Without a quote, a hint to select the wrong part of the answer. */
  markable?: boolean;
  /** Under the note. Default `general.aiFeedback.privacy`. */
  privacy?: string;
  /** Send (Bad) or a pill pressed (Good). */
  onSubmit?: (value: AiFeedbackValue) => void;
  /** Shows the ×. */
  onClose?: () => void;
  /** Send failed: an error line under the note (an AiReceipt, tone `error`); Send stays pressable to try again. */
  error?: string;
  /** Replaces the reasons with a loading skeleton, the empty picture or the error with a Retry pill. The question and Close stay. */
  state?: BlockBodyStateName;
  /** The Retry pill of the `error` state. */
  onRetry?: () => void;
  /** `sent`: the receipt's words. Default `general.aiFeedback.sent`. */
  receipt?: string;
  /** `sent`: after the receipt, quieter. Default the picked reason. */
  receiptMeta?: string;
  /** `sent`: shows Undo. */
  onUndo?: () => void;
  /** `sent`: one next step after Undo, e.g. an "Answer again" FlatButton. */
  action?: ReactNode;
}

const GOOD: [string, IconSource][] = [
  ['steps', iconListBullet],
  ['sources', iconLink],
  ['time', iconClock],
];
const BAD: [string, IconSource][] = [
  ['inaccurate', iconCloseCircle],
  ['outdated', iconClock],
  ['source', iconLink],
  ['offTopic', iconTarget],
  ['long', iconText],
  ['other', iconMoreHorizontal],
];

/**
 * AiFeedback — the well under AiMessageActions once a thumb is pressed. It
 * opens in place and asks one short question with selectable reason tags (a
 * quiet icon that turns into a check in the same slot, so a tag never changes
 * width). Good sends on one press. Bad opens a note under the tags once a
 * reason is picked, with the passage marked as wrong (a dismissible tag) and a
 * Send pill in its bottom row. Sent, the well folds to an AiReceipt with Undo
 * and one next step.
 */
export const AiFeedback = forwardRef<HTMLDivElement, AiFeedbackProps>(
  (
    {
      rating,
      status = 'open',
      reasons: reasonsProp,
      question,
      value: valueProp,
      defaultValue = null,
      onValueChange,
      note: noteProp,
      defaultNote = '',
      onNoteChange,
      quote,
      onQuoteRemove,
      markable,
      privacy,
      error,
      state,
      onRetry,
      onSubmit,
      onClose,
      receipt,
      receiptMeta,
      onUndo,
      action,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiFeedback, enGeneralAiState);
    const uid = useId();
    const [value, setValue] = useControllableState<string | null>({ value: valueProp, defaultValue, onChange: onValueChange, name: 'AiFeedback value' });
    const [note, setNote] = useControllableState<string>({ value: noteProp, defaultValue: defaultNote, onChange: onNoteChange, name: 'AiFeedback note' });
    const good = rating === 'good';
    const reasons: AiFeedbackReason[] =
      reasonsProp ??
      (good ? GOOD : BAD).map(([key, icon]) => ({
        key,
        icon,
        label: t(`general.aiFeedback.${rating}.${key}` as OrvainMessageKey),
        ...(good ? {} : { prompt: t(`general.aiFeedback.prompt.${key}` as OrvainMessageKey) }),
      }));
    const picked = reasons.find((r) => r.key === value);
    const sending = status === 'sending';
    const send = () => {
      if (!picked || sending) return;
      onSubmit?.({ rating, reason: picked.key, note, ...(quote ? { quote } : {}) });
    };
    const pick = (key: string) => {
      if (sending) return;
      const next = value === key && !good ? null : key;
      setValue(next);
      if (good && next) onSubmit?.({ rating, reason: next, note: '' });
    };

    if (status === 'sent') {
      return (
        <div ref={ref} className={clsx(styles.root, className)} data-status="sent" data-rating={rating} {...rest}>
          <div className={styles.receipt}>
            <AiReceipt detail={receiptMeta ?? picked?.label} onUndo={onUndo} undoLabel={t('general.aiFeedback.undo')} action={action}>
              {receipt ?? t('general.aiFeedback.sent')}
            </AiReceipt>
          </div>
        </div>
      );
    }

    const placeholder = picked?.prompt;
    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={`${uid}-q`}
        className={clsx(styles.root, className)}
        data-status={status}
        data-rating={rating}
        data-picked={picked ? '' : undefined}
        {...rest}
      >
        <div className={styles.well}>
          <div className={styles.head}>
            <Text as="span" id={`${uid}-q`} variant="body" size={14} weight="medium">
              {question ?? t(good ? 'general.aiFeedback.questionGood' : 'general.aiFeedback.questionBad')}
            </Text>
            {onClose && (
              <IconButton
                look="tertiary"
                intent="neutral"
                size="2xs"
                shape="round"
                icon={iconClose}
                aria-label={t('general.aiFeedback.close')}
                onClick={onClose}
              />
            )}
          </div>
          {state ? <BlockBodyState state={state} onRetry={onRetry} emptyTitle={t('general.aiState.feedbackTitle')} emptyText={t('general.aiState.feedbackText')} /> : null}
          {!state && (
          <div className={styles.reasons} role="group" aria-label={t('general.aiFeedback.reasons')}>
            {reasons.map((r) => (
              <Tag
                key={r.key}
                size="md"
                selected={value === r.key}
                selectedTone="neutral"
                showCheck
                disabled={sending}
                leading={r.icon != null ? <IconBase icon={r.icon} size="sm" aria-hidden="true" /> : undefined}
                onSelectedChange={() => pick(r.key)}
              >
                {r.label}
              </Tag>
            ))}
          </div>
          )}
          {!good && !state && (
            <Fold open={!!picked} fade className={styles.fold}>
              <TextArea
                className={styles.note}
                variant="v4"
                compact
                rows={1}
                aria-label={t('general.aiFeedback.note')}
                placeholder={placeholder ? `${placeholder} ${t('general.aiFeedback.optional')}` : t('general.aiFeedback.note')}
                value={note}
                state={sending ? 'readonly' : 'default'}
                onValueChange={setNote}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    send();
                  }
                }}
                toolbar={
                  <div className={styles.noteFoot}>
                    {quote ? (
                      <span className={styles.quote}>
                        <Tag
                          size="sm"
                          className={styles.quoteTag}
                          leading={<IconBase icon={iconFlag} size="sm" aria-hidden="true" />}
                          dismissible={onQuoteRemove != null}
                          dismissAriaLabel={t('general.aiFeedback.removeMark')}
                          onDismiss={() => onQuoteRemove?.()}
                        >
                          <VisuallyHidden>{t('general.aiFeedback.marked')}: </VisuallyHidden>
                          <span className={styles.quoteText}>“{quote}”</span>
                        </Tag>
                      </span>
                    ) : markable ? (
                      <Text as="span" variant="caption" size={12} className={styles.hint}>
                        <IconBase icon={iconFlag} size="sm" aria-hidden="true" />
                        <span>{t('general.aiFeedback.markHint')}</span>
                      </Text>
                    ) : (
                      <span className={styles.spacer} />
                    )}
                    <FlatButton
                      className={styles.send}
                      variant="primary"
                      intent="neutral"
                      size="xs"
                      pill
                      leftIcon={false}
                      rightIcon={false}
                      loading={sending}
                      aria-label={sending ? t('general.aiFeedback.sending') : undefined}
                      disabled={!picked}
                      onClick={send}
                    >
                      {t('general.aiFeedback.send')}
                    </FlatButton>
                  </div>
                }
              />
              <Text as="p" variant="caption" size={12} className={styles.privacy}>{privacy ?? t('general.aiFeedback.privacy')}</Text>
            </Fold>
          )}
          {error != null && error !== '' && (
            <AiReceipt tone="error" className={styles.error}>
              {error}
            </AiReceipt>
          )}
        </div>
      </div>
    );
  },
);
AiFeedback.displayName = 'AiFeedback';
